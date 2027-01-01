import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { checkGrayText, disabledInk } from './disabled-reference.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4932, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4932/'
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(base + '#componenti/number-input/contatore')
  await setTheme(page, theme)
  const section = page.locator('section[aria-labelledby="componenti/number-input/contatore"]')
  const rows = section.locator('.number-row')
  await rows.first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  const sizes = () => rows.evaluateAll(items => items.map(row => {
    const field = row.querySelector('input').getBoundingClientRect()
    const actions = [...row.querySelectorAll(':scope > button.action-step')].map(button => {
      const box = button.getBoundingClientRect()
      const svg = button.querySelector('svg')
      return [box.width, box.height, box.top - field.top, box.bottom - field.bottom,
        parseFloat(getComputedStyle(svg).width), svg.checkVisibility({ opacityProperty: true, visibilityProperty: true })]
    })
    return [field.height, ...actions]
  }))
  const expected = [32, 40, 48].map((size, i) => {
    const side = touch ? 48 : size
    const action = [side, side, 0, 0, [16, 20, 24][i], true]
    return [side, action, action]
  })
  // A translated article can give slightly different rounding at its two edges.
  // Check layout through the entry, then keep the exact viewport measurements.
  const frames = await rows.evaluateAll(async items => {
    const entry = items[0].closest('article').getAnimations().filter(a => a.animationName === 'enter')
    const layout = () => items.map(row =>
      [row.querySelector('input'), ...row.querySelectorAll(':scope > button.action-step')].map(el => el.offsetHeight))
    const samples = [layout()]
    const finished = Promise.all(entry.map(a => a.finished))
    while (entry.some(a => a.pending || a.playState === 'running')) {
      await new Promise(requestAnimationFrame)
      samples.push(layout())
    }
    await finished
    return samples
  })
  const heights = expected.map(([side]) => [side, side, side])
  for (const frame of frames) assert.deepEqual(frame, heights, 'Altezze durante l’ingresso')
  const before = await sizes()
  const hit = el => touch ? el.tap() : el.click()
  for (const [label, limit, up, counter] of [
    ['Tavoli', 1, false, true], ['Sedie', 12, true, true], ['Vassoi', 4, true, true],
    ['Bottiglie', 0, false, false], ['Fuori intervallo', 10, true, false],
  ]) {
    const field = page.getByRole('spinbutton', { name: label, exact: true })
    const step = plus => page.getByRole('button', { name: (plus ? 'Aumenta ' : 'Diminuisci ') + label, exact: true })
    const blocked = step(up)
    const allowed = step(!up)
    const inner = String(limit + (up ? -1 : 1))
    await field.fill(inner)
    await field.press('Enter')
    assert.ok(await blocked.isEnabled())
    const original = await paint(blocked.locator('svg'))
    const value = await paint(field)
    await hit(blocked)
    assert.equal(await field.inputValue(), String(limit))
    assert.ok(await blocked.isDisabled() && await allowed.isEnabled() && await field.isEditable())
    assert.deepEqual(await paint(field), value)
    const muted = await paint(blocked.locator('svg'))
    const active = await paint(allowed.locator('svg'))
    assert.deepEqual(muted.ink, disabledInk(theme), label)
    assert.deepEqual(active.ink, original.ink)
    assert.ok(ratio(active.ink, muted.ink) >= 3)
    if (counter) assert.deepEqual(muted.fill, theme === 'dark' ? [37, 37, 41] : [246, 246, 246])
    else assert.equal(await blocked.locator('.elastic-indicator').evaluate(el =>
      getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
    await blocked.evaluate(el => { el.focus(); el.click() })
    assert.ok(await blocked.evaluate(el => el !== document.activeElement))
    assert.equal(await field.inputValue(), String(limit))
    await page.emulateMedia({ forcedColors: 'active' })
    await checkGrayText(blocked.locator('svg'))
    await page.emulateMedia({ forcedColors: 'none' })
    await hit(allowed)
    assert.equal(await field.inputValue(), inner)
    assert.ok(await blocked.isEnabled())
    assert.deepEqual((await paint(blocked.locator('svg'))).ink, original.ink)
  }
  assert.deepEqual(before, expected, 'Altezza e icone dei passi')
  assert.deepEqual(await sizes(), expected, 'Geometria dopo i cambi di stato')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, '· taglie, limiti, azione opposta e ripristino OK')
}

try {
  for (const [width, height] of [[1440, 940], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
