import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4392, strictPort: true }, logLevel: 'error',
})

async function check(width, height, surface) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => { if (r.method() !== 'GET' || r.isNavigationRequest() && !r.url().endsWith('/')) errors.push(r.method()) })
  page.setDefaultTimeout(5000)
  await page.goto('http://127.0.0.1:4392/#componenti/radio-button')
  await setTheme(page, surface)
  const demo = page.getByRole('region', { name: 'Fondo ' + surface })
  const group = name => demo.getByRole('radiogroup', { name, exact: true })
  const option = name => demo.getByRole('radio', { name, exact: true })
  const action = name => demo.getByRole('button', { name })
  const label = node => node.locator('xpath=ancestor::label')
  const click = node => touch ? node.tap() : node.click()
  const finish = node => node.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished.catch(() => {}))).then(() => {}))
  const ice = group('Ghiaccio')
  const cubes = option('Cubetti')
  const none = option('Senza ghiaccio')
  const data = () => demo.locator('form').evaluate(el => [...new FormData(el)])
  await ice.waitFor()
  await page.evaluate(() => document.fonts.ready)
  // The article enters from below. Measure the form only after that translation.
  await page.locator('article').evaluate(el => Promise.all(el.getAnimations()
    .filter(a => a instanceof CSSAnimation && a.animationName === 'enter')
    .map(a => a.finished)).then(() => {}))
  await finish(demo)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  assert.equal(await demo.locator('input:not([type=radio]), [aria-checked=mixed], [aria-busy]').count(), 0)
  for (const [name, side, area] of [['Formato', 16, 32], ['Bicchiere', 20, 40], ['Ghiaccio', 24, 48], ['Guarnizione', 24, 56]]) {
    const current = group(name)
    const input = current.getByRole('radio').first()
    assert.deepEqual(await input.evaluate(el => {
      const core = el.nextElementSibling
      return [el.offsetWidth, el.offsetHeight, core.offsetWidth, core.offsetHeight, el.labels[0].offsetHeight,
        parseFloat(getComputedStyle(el).borderRadius) >= el.offsetWidth / 2]
    }), [side, side, side / 2, side / 2, touch ? Math.max(area, 48) : area, true])
  }
  assert.equal(await group('Formato').getAttribute('aria-orientation'), 'horizontal')
  assert.equal(await ice.getAttribute('aria-orientation'), 'vertical')
  const [a, b] = await group('Formato').locator('input').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().top))
  assert.equal(a, b)
  assert.ok((await cubes.boundingBox()).y < (await none.boundingBox()).y)
  assert.ok(await option('Tritato').isDisabled())
  assert.equal(await group('Guarnizione').locator('input:enabled').count(), 0)
  const legendColor = name => group(name).locator('legend').evaluate(el => getComputedStyle(el).color)
  assert.equal(await legendColor('Ghiaccio'), await legendColor('Formato'))
  assert.notEqual(await legendColor('Ghiaccio'), await legendColor('Guarnizione'))
  assert.equal(await group('Bicchiere').getAttribute('aria-invalid'), 'true')
  assert.ok(await option('Coppa').isChecked())
  assert.ok(await option('Coppa').evaluate(el => !el.validity.valid))
  const top = () => ice.evaluate(el => el.getBoundingClientRect().top + scrollY)
  const initialTop = await top()
  await click(label(option('Tumbler')))
  assert.equal(await group('Bicchiere').getAttribute('aria-invalid'), null)
  assert.ok(await option('Coppa').evaluate(el => el.validity.valid))
  assert.equal(await top(), initialTop)
  assert.deepEqual(await data(), [])
  await click(action('Verifica'))
  assert.equal(await ice.getAttribute('aria-invalid'), 'true')
  assert.equal(await ice.locator('input[aria-invalid=true]').count(), 0)
  assert.ok(await ice.getByText('Scegli il tipo di ghiaccio.').isVisible())
  assert.ok(await ice.evaluate(el => el.getAttribute('aria-describedby').split(' ').length >= 2 &&
    el.getAttribute('aria-describedby').split(' ').every(id => document.getElementById(id)?.innerText)))
  assert.ok(await cubes.evaluate(el => el === document.activeElement && el.validity.valueMissing))
  await page.keyboard.press('Space')
  assert.deepEqual(await data(), [['ghiaccio', 'cubetti']])
  assert.equal(await ice.getAttribute('aria-invalid'), null)
  await finish(ice)
  const appearance = node => node.evaluate(el => {
    const style = getComputedStyle(el)
    const core = el.nextElementSibling
    return [style.backgroundColor, getComputedStyle(core).backgroundColor, core.getBoundingClientRect().width]
  })
  const [fill, ink, diameter] = await appearance(cubes)
  assert.notEqual(fill, ink)
  assert.equal(diameter, 12)
  assert.equal((await appearance(none))[2], 0)
  await page.keyboard.press('ArrowDown')
  assert.deepEqual(await data(), [['ghiaccio', 'senza']])
  assert.ok(await none.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineWidth === '2px'))
  await finish(ice)
  assert.deepEqual(await appearance(none), [fill, ink, diameter])
  assert.equal((await appearance(cubes))[2], 0)
  await page.keyboard.press('ArrowLeft')
  assert.ok(await cubes.isChecked())
  await page.keyboard.press('Tab')
  assert.ok(await action('Verifica').evaluate(el => el === document.activeElement))
  await page.keyboard.press('Shift+Tab')
  assert.ok(await cubes.evaluate(el => el === document.activeElement))
  await finish(ice)
  await click(label(cubes))
  assert.ok(await cubes.isChecked())
  assert.equal(await cubes.evaluate(el => el.parentElement.getAnimations().filter(a => a instanceof CSSAnimation).length), 0)
  if (!touch) {
    await page.mouse.move(1, 1)
    await finish(ice)
    const rest = await appearance(none)
    await label(none).hover()
    await finish(ice)
    assert.notEqual((await appearance(none))[0], rest[0])
    await page.mouse.down()
    await finish(ice)
    assert.equal(await none.evaluate(el => getComputedStyle(el.parentElement).scale), '0.91')
    await page.mouse.up()
    const samples = await ice.evaluate(el => {
      const inputs = el.querySelectorAll('input')
      const from = inputs[0].nextElementSibling
      const to = inputs[2].nextElementSibling
      const bounce = to.parentElement.getAnimations().find(a => a.effect.getTiming().duration === 340)
      const exit = from.getAnimations().find(a => a.transitionProperty === 'scale')
      const enter = to.getAnimations().find(a => a.transitionProperty === 'scale')
      const timeline = [bounce, exit, enter]
      const times = timeline.map(a => a.currentTime)
      timeline.forEach(a => a.pause())
      const frames = bounce.effect.getKeyframes().map(k => {
        timeline.forEach(a => { a.currentTime = k.computedOffset * 340 })
        const rect = to.parentElement.nextElementSibling.getBoundingClientRect()
        return [Math.round(to.parentElement.getBoundingClientRect().width / inputs[2].offsetWidth * 100),
          from.getBoundingClientRect().width, to.getBoundingClientRect().width, rect.x, rect.y]
      })
      return { frames, times }
    })
    assert.ok(Math.max(...samples.times) - Math.min(...samples.times) < 20)
    const frames = samples.frames
    assert.deepEqual(frames.slice(-3).map(f => f[0]), [76, 111, 100])
    assert.ok(frames[1][1] > 0 && frames[1][1] < diameter && frames[1][2] > 0)
    assert.ok(frames[2][2] > diameter)
    assert.deepEqual(frames.at(-1).slice(1, 3), [0, diameter])
    for (const frame of frames) assert.deepEqual(frame.slice(3), frames[0].slice(3))
    await ice.evaluate(el => {
      const inputs = el.querySelectorAll('input')
      inputs[0].click()
      inputs[2].click()
      inputs[0].click()
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(await data(), [['ghiaccio', 'cubetti']])
  }
  await click(label(none))
  if (width !== 390) {
    assert.equal(await ice.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    assert.equal((await appearance(none))[2], diameter)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await ice.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  }
  assert.equal(await ice.locator('input:checked').count(), 1)
  await click(action('Verifica'))
  assert.ok(await none.isChecked() && await label(none).isVisible())
  assert.deepEqual(await data(), [['ghiaccio', 'senza']])
  assert.equal(await demo.locator('form output').count(), 0)
  assert.ok(await action('Verifica').locator('.lucide-check').evaluate(el =>
    el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0))
  await click(action('Ripristina'))
  assert.equal(await action('Verifica').locator('.lucide-check').count(), 0)
  assert.deepEqual(await data(), [])
  assert.equal(await ice.getAttribute('aria-invalid'), null)
  assert.ok(await option('Corto').isChecked())
  await option('Corto').focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await option('Lungo').isChecked())
  await page.emulateMedia({ forcedColors: 'active' })
  await finish(group('Formato'))
  const forced = await appearance(option('Lungo'))
  assert.notEqual(forced[0], forced[1])
  assert.equal(forced[2], 8)
  assert.deepEqual(errors, [])
  console.log('Radio Button', width, surface, 'OK')
  await page.close()
}

try {
  for (const [w, h] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(w, h, surface)
  }
} finally {
  await server.close()
  await browser.close()
}
