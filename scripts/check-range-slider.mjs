import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4396, strictPort: true }, logLevel: 'error',
})

async function check(width, height, surface) {
  const touch = width < 700
  const reduce = width === 320
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: reduce ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto('http://127.0.0.1:4396/#componenti/range-slider')
  await setTheme(page, surface)
  const demo = page.getByRole('region', { name: 'Fondo ' + surface })
  const field = name => demo.getByRole('slider', { name, exact: true })
  const group = name => field(name + ', minimo').locator('xpath=ancestor::div[contains(@class,"loruni-slider")]')
  const low = field('Intensità, minimo')
  const high = field('Intensità, massimo')
  const pair = group('Intensità')
  const form = demo.locator('form')
  const values = () => form.evaluate(el => [...new FormData(el)])
  const confirmed = demo.locator('.slider-confirmed')
  const disks = pair.locator('.slider-thumb')
  const finish = node => node.evaluate(el => Promise.all(el.getAnimations({ subtree: true })
    .map(a => a.finished.catch(() => {}))).then(() => {}))
  await low.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await finish(page.locator('article'))
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  for (const [name, side, area] of [['Compact', 16, 32], ['Default', 20, 40], ['Touch', 24, 48], ['Large', 32, 56]]) {
    const row = group(name)
    assert.equal(await row.getByRole('slider').count(), 2)
    assert.equal(await row.locator('.slider-track').evaluate(el => el.offsetHeight), side)
    assert.equal(await row.locator('.range-hit').evaluate(el => el.offsetHeight), touch ? Math.max(area, 48) : area)
    assert.equal(await row.locator('.slider-thumb').count(), 2)
  }
  const initial = [['intensita', '25'], ['intensita', '75'], ['temperatura', '-2.5'], ['temperatura', '5']]
  assert.deepEqual(await values(), initial)
  assert.ok(await field('Volume, minimo').isDisabled() && await field('Volume, massimo').isDisabled())
  assert.equal(await pair.locator('.slider-mark').count(), 5)
  for (const el of await demo.locator('.slider-scale > span, .slider-value > span:last-child').all()) {
    assert.ok(await el.evaluate(node => {
      const r = document.createRange()
      r.selectNodeContents(node)
      return r.getBoundingClientRect().height <= parseFloat(getComputedStyle(node).lineHeight) + 1 &&
        r.getBoundingClientRect().right <= innerWidth
    }))
  }
  for (const input of [low, high]) {
    assert.ok(await input.getAttribute('aria-describedby'))
    assert.equal(await input.getAttribute('type'), 'range')
  }
  await low.focus()
  await page.keyboard.press('Tab')
  assert.ok(await high.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineWidth === '2px'))
  assert.equal(await high.evaluate(el => el.getAnimations().some(a => a.id === 'impulso-soft')), !reduce)
  await page.keyboard.down('ArrowLeft')
  await page.keyboard.down('ArrowLeft')
  assert.equal(await high.inputValue(), '73')
  assert.match(await confirmed.innerText(), /75%/)
  await page.keyboard.up('ArrowLeft')
  assert.match(await confirmed.innerText(), /73%/)
  await page.keyboard.press('Shift+Tab')
  assert.ok(await low.evaluate(el => el.matches(':focus-visible')))
  await low.press('End')
  assert.equal(await low.inputValue(), '73')
  assert.equal(await low.getAttribute('max'), '73')
  assert.equal(await high.getAttribute('min'), '73')
  await high.press('Home')
  assert.equal(await high.inputValue(), '73')
  await high.press('End')
  await low.press('Home')
  assert.deepEqual((await values()).slice(0, 2), [['intensita', '0'], ['intensita', '100']])
  const temp = field('Temperatura, minimo')
  await temp.press('ArrowUp')
  assert.equal(await temp.inputValue(), '-2.4')
  assert.equal(await temp.getAttribute('aria-valuetext'), '-2,4 °C')
  await temp.press('ArrowDown')
  assert.equal(await temp.inputValue(), '-2.5')
  const reset = () => form.getByRole('button', { name: 'Ripristina' }).click()
  await reset()
  assert.deepEqual(await values(), initial)

  await pair.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const rect = await pair.locator('.slider-track').boundingBox()
  const y = Math.round(rect.y + rect.height / 2)
  const x = n => Math.round(rect.x + rect.height / 2 + (rect.width - rect.height) * n / 100)
  const cdp = await page.context().newCDPSession(page)
  async function gesture(type, n) {
    if (touch) await cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints: type === 'touchEnd' ? [] : [{ x: x(n), y }],
    })
    else if (type === 'touchEnd') await page.mouse.up()
    else {
      await page.mouse.move(x(n), y)
      if (type === 'touchStart') await page.mouse.down()
    }
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())))
  }
  const scales = () => disks.evaluateAll(nodes => nodes.map(n => getComputedStyle(n).scale))
  async function position(a, b) {
    const current = [Number(await low.inputValue()), Number(await high.inputValue())]
    assert.ok(Math.abs(current[0] - a) <= 1 && Math.abs(current[1] - b) <= 1, current.join(', '))
    assert.equal(await pair.locator('.slider-value').innerText(), current.join('% – ') + '%')
    const fill = await pair.locator('.slider-fill').boundingBox()
    for (const i of [0, 1]) {
      const circle = await disks.nth(i).boundingBox()
      const center = circle.x + circle.width / 2
      assert.ok(Math.abs(center - x(current[i])) < 1)
      assert.ok(Math.abs(center - (i ? fill.x + fill.width - fill.height / 2 : fill.x + fill.height / 2)) < 1)
    }
  }
  for (const i of [0, 1]) {
    const start = i ? 75 : 25
    const before = await confirmed.innerText()
    await gesture('touchStart', start)
    await finish(pair)
    assert.equal((await scales())[i], reduce ? '1' : '0.91')
    assert.equal((await scales())[1 - i], '1')
    for (const n of i ? [55, 96, 65] : [45, 5, 35]) {
      await gesture('touchMove', n)
      await position(i ? 35 : n, i ? n : 75)
      assert.equal(await confirmed.innerText(), before)
    }
    await finish(pair)
    assert.equal((await scales())[i].includes(' '), !reduce)
    await gesture('touchEnd')
    assert.notEqual(await confirmed.innerText(), before)
    const bounces = () => disks.evaluateAll(nodes => nodes.map(n => n.getAnimations().some(a => a.animationName === 'elastic-bounce')))
    assert.deepEqual(await bounces(), [!reduce && i === 0, !reduce && i === 1])
    if (!reduce) {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.deepEqual(await scales(), ['1', '1'])
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.deepEqual(await bounces(), [false, false])
    }
  }
  await gesture('touchStart', 35)
  await gesture('touchMove', 95)
  await gesture('touchEnd')
  assert.equal(await low.inputValue(), await high.inputValue())
  await gesture('touchStart', 65)
  await gesture('touchMove', 20)
  await gesture('touchEnd')
  await position(20, 65)
  await gesture('touchStart', 90)
  await gesture('touchEnd')
  await position(20, 90)
  if (!touch) {
    assert.ok(await high.evaluate(el => el === document.activeElement), 'il clic lascia attivo il massimo')
    const previous = Number(await high.inputValue())
    await page.keyboard.press('ArrowLeft')
    assert.equal(Number(await high.inputValue()), previous - 1)
  }
  await form.getByRole('button', { name: 'Verifica' }).click()
  assert.ok((await form.locator('output').innerText()).includes(await high.inputValue() + '%'))
  await temp.press('ArrowRight')
  assert.equal(await temp.inputValue(), '-2.4')
  await reset()
  assert.equal(await temp.inputValue(), '-2.5')
  assert.deepEqual(await values(), initial)
  await position(25, 75)
  await page.emulateMedia({ forcedColors: 'active' })
  assert.ok(await pair.evaluate(el => {
    const bg = name => getComputedStyle(el.querySelector(name)).backgroundColor
    return bg('.slider-track') !== bg('.slider-fill') && bg('.slider-fill') !== bg('.slider-thumb')
  }))
  assert.deepEqual(errors, [])
  console.log('PASS RangeSlider', width, surface)
  await page.close()
}

try {
  for (const [width, height] of [[1440, 940], [390, 844], [320, 740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(width, height, surface)
  }
} finally {
  await browser.close()
  await server.close()
}
