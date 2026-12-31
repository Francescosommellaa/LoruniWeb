import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { build, preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { checkGrayText, disabledInk } from './disabled-reference.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4775, strictPort: true }, logLevel: 'error',
})
const origin = 'http://127.0.0.1:4775/'
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []
const html = readFileSync('dist-studio/index.html', 'utf8')
  .replace(/src="\/assets\/index-[^"]+\.js"/, 'src="/embedded.js"')

async function check(width, height, theme, script) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  const hit = el => touch ? el.tap() : el.click()
  page.on('pageerror', e => failures.push(e.message))
  page.on('console', m => { if (m.type() === 'error') failures.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) failures.push(r.status()) })
  const expect = (actual, wanted, label) => {
    if (JSON.stringify(actual) !== JSON.stringify(wanted)) failures.push([width, theme, label, actual, wanted])
  }
  const muted = disabledInk(theme)
  const rail = theme === 'dark' ? [37, 37, 41] : [246, 246, 246]
  await page.goto(origin + '#componenti/video')
  await setTheme(page, theme)
  const controls = page.locator('.video-controls')
  await controls.first().waitFor()
  assert.equal(await controls.count(), 2)
  for (const row of await controls.all()) {
    assert.ok(await row.getByRole('slider').isDisabled())
    expect((await paint(row.locator('.slider-track'))).fill, rail, 'traccia')
    expect((await paint(row.locator('.slider-thumb'))).fill, rail, 'cursore')
    expect((await paint(row.locator('.slider-fill'))).fill, muted, 'riempimento')
    expect((await paint(row.locator('.video-time'))).ink, muted, 'tempo')
  }
  await page.emulateMedia({ forcedColors: 'active' })
  await checkGrayText(controls.locator('.video-time')).catch(() => failures.push([width, theme, 'tempo GrayText']))
  await page.emulateMedia({ forcedColors: 'none' })
  const row = controls.first()
  await hit(row.getByRole('button', { name: 'Riproduci' }))
  await row.getByRole('slider', { disabled: false }).waitFor()
  await hit(row.getByRole('button', { name: 'Pausa' }))
  const time = await paint(row.locator('.video-time'))
  assert.ok(ratio(time.ink, time.fill) >= 4.5 && ratio(time.ink, muted) >= 3)

  await page.route(origin + 'embedded.html', route => route.fulfill({
    contentType: 'text/html', body: html.replace('<html ', '<html data-surface="' + theme + '" '),
  }))
  await page.route(origin + 'embedded.js', route => route.fulfill({ contentType: 'text/javascript', body: script }))
  await page.goto(origin + 'embedded.html')
  const faces = page.locator('.feedback-ratings input')
  await faces.first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  const prompt = page.locator('.feedback-question > span')
  const comment = page.getByRole('textbox')
  await comment.fill('Luna')
  const available = await paint(prompt)
  const action = page.getByRole('button', { name: 'Invia' })
  await hit(faces.first().locator('..'))
  await action.press('Enter')
  assert.equal(await page.locator('.feedback-ratings input:disabled').count(), 4)
  assert.ok(await comment.evaluate(n => n.readOnly && n.matches(':enabled')))
  const locked = await paint(prompt)
  expect(locked.ink, muted, 'domanda')
  expect(ratio(locked.ink, available.ink) >= 3, true, 'distinzione della domanda')
  const group = page.locator('.feedback-ratings')
  expect(await group.evaluate(el => el.getAnimations({ subtree: true }).length), 0, 'rimbalzo interrotto')
  const selected = await paint(group.locator(':checked + span'))
  expect(ratio(selected.ink, (await paint(faces.first())).fill) >= 4.5, true, 'segno selezionato')
  expect(selected.ink, [189, 189, 190], 'segno come Checkbox')
  for (const face of await group.locator('input:not(:checked) + span').all()) {
    expect((await paint(face)).ink, muted, 'giudizio non selezionato')
  }
  await page.emulateMedia({ forcedColors: 'active' })
  await checkGrayText(page.locator('.feedback-question > span,.feedback-ratings input:disabled + span'))
    .catch(() => failures.push([width, theme, 'giudizi GrayText']))
  await page.emulateMedia({ forcedColors: 'none' })
  await page.evaluate(() => window.dispatchEvent(new Event('reject-feedback')))
  await page.getByText('Invio non riuscito. Riprova.').waitFor()
  assert.equal(await comment.inputValue(), 'Luna')
  assert.ok(await faces.first().isChecked() && await faces.first().isEnabled())
  assert.deepEqual(await paint(prompt), available)

  const nested = page.getByRole('radiogroup', { name: 'Tema' })
  const reference = page.getByRole('radiogroup', { name: 'Riferimento' })
  const state = el => [el, ...el.querySelectorAll('.switch-thumb,svg')].map(n => {
    const s = getComputedStyle(n)
    return [s.backgroundColor, n.matches('svg') && s.color, s.boxShadow, s.scale, s.rotate]
  })
  assert.equal(await nested.locator('input:disabled').count(), 3)
  expect(await nested.evaluate(state), await reference.evaluate(state), 'Fieldset e Switch')
  const last = nested.locator('label').last()
  await last.scrollIntoViewIfNeeded()
  const box = await last.boundingBox()
  if (touch) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  else {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    expect(await nested.evaluate(state), await reference.evaluate(state), 'pressione')
    await page.mouse.up()
  }
  assert.ok(await nested.locator('input').first().isChecked())
  await hit(page.getByText('Cambia disponibilità'))
  await hit(last)
  assert.ok(await nested.locator('input').last().isChecked())
  console.log(width, theme, 'Video, Feedback, Switch in Fieldset · anomalie cumulative', failures.length)
  await page.close()
}

try {
  const { output } = await build({
    configFile: false, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: { write: false, rollupOptions: { input: 'scripts/embedded-reference.tsx', output: { format: 'iife' } } },
  })
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme, output.find(c => c.type === 'chunk').code)
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server.close()
}
