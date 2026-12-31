import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4356, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4356/'

async function verify(width, height, surface, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const demo = page.locator('html[data-surface=' + surface + '] .date-picker-guide')
  const field = demo.getByRole('combobox', { name: 'Disponibilità', exact: true })
  const popup = demo.getByRole('dialog')
  const press = key => page.keyboard.press(key)
  const action = target => touch ? target.tap() : target.click()
  const day = date => popup.locator('[data-date="' + date + '"]')
  await page.goto(base + '#componenti/date-picker')
  await setTheme(page, surface)
  await field.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(330)
  if (theme) {
    const editable = demo.getByRole('combobox', { name: 'Data dell’evento' })
    await editable.fill('29022024')
    await editable.press('Enter')
    await editable.press('ArrowDown')
    await popup.waitFor()
    await page.waitForTimeout(330)
    const paint = el => {
      const css = getComputedStyle(el)
      const channels = color => color.match(/\d+/g).slice(0, 3).map(Number)
      return [channels(css.backgroundColor), channels(css.color), css.colorScheme]
    }
    const [bg, ink, scheme] = await popup.evaluate(paint)
    const dark = surface === 'dark'
    assert.ok(bg.every(c => dark ? c < 64 : c > 220), 'Fondo del calendario ' + surface)
    assert.ok(ink.every(c => dark ? c > 220 : c < 64))
    assert.equal(scheme, surface)
    assert.equal(await day('2024-02-29').evaluate(el => getComputedStyle(el).borderStyle), 'solid')
    for (const step of ['mese', 'anno']) {
      await action(popup.getByLabel('Scegli ' + step))
      assert.deepEqual(await popup.evaluate(paint), [bg, ink, scheme])
      assert.equal(await popup.locator('[aria-selected=true]').count(), 1)
    }
    await press('Escape')
    assert.equal(await editable.inputValue(), '29/02/2024')
  } else {
    await field.focus()
    await page.keyboard.type('29022024')
    await page.keyboard.insertText('2024-03-15')
    assert.equal(await field.innerText(), 'Scegli una data', 'Niente scrittura o incolla sul comando')
    assert.equal(await field.evaluate(el => el.tagName), 'BUTTON')
    await field.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = await field.boundingBox()
    const point = { position: { x: 18, y: Math.round(box.height / 2) } }
    if (touch) await field.tap(point)
    else await field.click(point)
    await popup.waitFor()
    assert.ok(await day('2024-02-14').isDisabled())
    assert.ok(await day('2024-02-04').isDisabled())
    await action(day('2024-02-29'))
    assert.equal(await field.innerText(), '29/02/2024')
    assert.ok(await field.evaluate(el => document.activeElement === el))
    await field.press('Enter')
    await press('ArrowLeft')
    await press('Escape')
    assert.equal(await field.innerText(), '29/02/2024')
    await field.press('Space')
    await popup.waitFor()
    await press('ArrowLeft')
    await press('Enter')
    assert.equal(await field.innerText(), '28/02/2024')
    await action(field.locator('svg'))
    await popup.waitFor()
    await press('Escape')
    const editable = demo.getByRole('combobox', { name: 'Data con limiti', exact: true })
    await editable.fill('29022024')
    await editable.press('Enter')
    assert.equal(await editable.inputValue(), '29/02/2024')
    assert.ok(await editable.evaluate(el => el.validity.valid))
  }
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  for (const theme of [true, false]) {
    for (const [width, height] of [[1440, 960], [390, 844], [320, 640], [568, 320]]) {
      for (const surface of ['dark', 'light']) {
        try {
          await verify(width, height, surface, theme)
          console.log('PASS', theme ? 'tema' : 'selezione', width, height, surface)
        } catch (error) {
          console.error('FAIL', theme ? 'tema' : 'selezione', width, height, surface, error)
          process.exitCode = 1
        }
      }
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
