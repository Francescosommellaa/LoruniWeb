import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4394, strictPort: true }, logLevel: 'error',
})

async function check(width, height, surface) {
  const touch = width < 700
  const reduce = width === 320
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: reduce ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.setDefaultTimeout(5000)
  await page.goto('http://127.0.0.1:4394/#componenti/slider')
  await setTheme(page, surface)
  const demo = page.getByRole('region', { name: 'Fondo ' + surface })
  const slider = name => demo.getByRole('slider', { name, exact: true })
  const root = input => input.locator('xpath=ancestor::div[contains(@class,"loruni-slider")]')
  const disk = input => root(input).locator('.slider-thumb')
  const finish = node => node.evaluate(el => Promise.all(el.getAnimations({ subtree: true })
    .map(a => a.finished.catch(() => {}))).then(() => {}))
  const normal = slider('Default')
  await normal.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await finish(page.locator('article'))
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  assert.equal(await demo.locator('[aria-busy], [aria-checked=mixed]').count(), 0)
  async function position(input) {
    const { error, visible } = await root(input).evaluate(el => {
      const field = el.querySelector('input')
      const track = el.querySelector('.slider-track').getBoundingClientRect()
      const fill = el.querySelector('.slider-fill').getBoundingClientRect()
      const thumb = el.querySelector('.slider-thumb')
      const circle = thumb.getBoundingClientRect()
      const ratio = (field.valueAsNumber - Number(field.min)) / (Number(field.max) - Number(field.min))
      const x = track.left + track.height / 2 + ratio * (track.width - track.height)
      return { error: Math.max(Math.abs(circle.left + circle.width / 2 - x),
        Math.abs(fill.right - fill.height / 2 - x)),
      visible: circle.width > 0 && circle.left >= track.left && circle.right <= track.right &&
        thumb.checkVisibility({ opacityProperty: true }) &&
        getComputedStyle(thumb).backgroundColor !== getComputedStyle(thumb.parentElement).backgroundColor }
    })
    assert.ok(error < 1, 'disallineamento in px ' + error)
    assert.ok(visible)
  }
  for (const [name, side, area, start] of [
    ['Compact', 16, 32, 0], ['Default', 20, 40, 60], ['Touch', 24, 48, 75], ['Large', 32, 56, 100],
  ]) {
    const input = slider(name)
    assert.deepEqual(await input.evaluate(el => [el.type, el.offsetHeight, el.valueAsNumber]),
      ['range', touch ? Math.max(area, 48) : area, start])
    assert.equal(await root(input).locator('.slider-track').evaluate(el => el.offsetHeight), side)
    await position(input)
  }
  await slider('Compact').focus()
  await page.keyboard.press('Tab')
  assert.ok(await normal.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineWidth === '2px'))
  assert.equal(await normal.evaluate(el => el.getAnimations().some(a => a.id === 'impulso-soft')), !reduce)
  const form = demo.locator('form')
  const values = () => form.evaluate(el => [...new FormData(el)])
  const intensity = slider('Intensità')
  const confirmed = demo.locator('.slider-confirmed')
  const temp = slider('Temperatura')
  for (const [node, last] of [[intensity, '100'], [temp, '10']]) {
    const end = root(node).locator('.slider-scale > span').last()
    assert.equal(await end.textContent(), last)
    assert.ok(await end.evaluate(el => {
      const range = document.createRange()
      range.selectNodeContents(el)
      const box = range.getBoundingClientRect()
      const bounds = el.closest('.slider-row').getBoundingClientRect()
      return range.getClientRects().length === 1 && box.left >= bounds.left && box.right <= bounds.right &&
        box.bottom <= bounds.bottom + 1
    }), last + ' su una riga entro la scala')
  }
  const trackWidth = (await temp.boundingBox()).width
  assert.equal(await root(intensity).locator('.slider-mark').count(), 5)
  assert.ok(await intensity.getAttribute('aria-describedby'))
  assert.ok(await slider('Volume').isDisabled())
  const volume = slider('Volume')
  await position(volume)
  const paint = node => root(node).evaluate(el =>
    ['.slider-track', '.slider-fill', '.slider-thumb'].map(s => getComputedStyle(el.querySelector(s)).backgroundColor))
  const locked = await paint(volume)
  assert.notDeepEqual(locked, await paint(normal))
  assert.notEqual(locked[0], locked[1])
  await volume.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const box = await volume.boundingBox()
  await page.mouse.move(box.x + 10, box.y + box.height / 2)
  await page.mouse.down()
  assert.deepEqual(await paint(volume), locked)
  assert.equal(await disk(volume).evaluate(el => getComputedStyle(el).scale), '1')
  await page.mouse.up()
  assert.equal(await volume.inputValue(), '60')
  const initial = [['intensita', '50'], ['temperatura', '-2.5']]
  assert.deepEqual(await values(), initial)
  await temp.press('ArrowUp')
  await temp.press('ArrowRight')
  await temp.press('ArrowDown')
  assert.equal(await temp.inputValue(), '-2.4')
  assert.equal(await temp.getAttribute('aria-valuetext'), '-2,4 °C')
  await temp.press('ArrowLeft')
  assert.equal(await temp.inputValue(), '-2.5')
  for (const [key, final] of [['Home', '-10'], ['End', '10']]) {
    await temp.press(key)
    assert.equal(await temp.inputValue(), final)
    assert.equal((await temp.boundingBox()).width, trackWidth)
    await position(temp)
  }
  await intensity.focus()
  await page.keyboard.down('ArrowLeft')
  await page.keyboard.down('ArrowLeft')
  assert.equal(await intensity.inputValue(), '48')
  assert.match(await confirmed.innerText(), /50%/)
  await page.keyboard.up('ArrowLeft')
  assert.match(await confirmed.innerText(), /48%/)
  await intensity.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const rect = await intensity.boundingBox()
  const y = Math.round(rect.y + rect.height / 2)
  const x = part => Math.round(rect.x + 10 + (rect.width - 20) * part)
  const scale = () => disk(intensity).evaluate(el => getComputedStyle(el).scale)
  const cdp = await page.context().newCDPSession(page)
  const finger = (type, part) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x: x(part), y }],
  })
  if (touch) await finger('touchStart', .48)
  else {
    await page.mouse.move(x(.48), y)
    await page.mouse.down()
  }
  await finish(disk(intensity))
  assert.equal(await scale(), reduce ? '1' : '0.91')
  for (const part of [.8, .25, .65]) {
    if (touch) await finger('touchMove', part)
    else await page.mouse.move(x(part), y)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())))
    const value = Number(await intensity.inputValue())
    assert.ok(Math.abs(value - part * 100) <= 1, 'valore ' + value)
    assert.equal(await root(intensity).locator('.slider-value').innerText(), value + '%')
    assert.match(await confirmed.innerText(), /48%/)
    await position(intensity)
  }
  await finish(disk(intensity))
  assert.equal((await scale()).includes(' '), !reduce)
  if (touch) await finger('touchEnd')
  else await page.mouse.up()
  assert.ok((await confirmed.innerText()).includes(await intensity.inputValue() + '%'))
  const bouncing = () => disk(intensity).evaluate(el => el.getAnimations().some(a => a.animationName === 'elastic-bounce'))
  assert.equal(await bouncing(), !reduce)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await scale(), '1')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await bouncing(), false)
  await form.getByRole('button', { name: 'Ripristina' }).click()
  assert.deepEqual(await values(), initial)
  await position(intensity)
  await position(temp)
  assert.match(await confirmed.innerText(), /50%/)
  await page.emulateMedia({ forcedColors: 'active' })
  for (const node of [intensity, volume]) {
    const [rail, fill, thumb] = await paint(node)
    assert.notEqual(rail, fill)
    assert.notEqual(fill, thumb)
  }
  assert.deepEqual(errors, [])
  console.log('PASS', width, surface)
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
