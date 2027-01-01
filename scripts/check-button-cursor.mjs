import { buttonReference } from './button-reference.mjs'
import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4382, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4382/') + '#componenti/button'
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []

async function open(width) {
  const page = await browser.newPage({ viewport: { width, height: 940 }, hasTouch: width < 700 })
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.setDefaultTimeout(5000)
  await page.goto(url)
  await page.locator('.button-guide').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.locator('.button-guide').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  return page
}

const fallback = { hover: 'pointer', press: 'pointer', disabled: 'not-allowed', loading: 'progress',
  expand: 'pointer', collapse: 'pointer' }

async function settled(button, name) {
  await button.page().waitForTimeout(200)
  const cursor = await button.evaluate(el => {
    const target = [...document.querySelectorAll(':hover')].at(-1)
    if (!el.contains(target)) throw Error('Puntatore fuori dal pulsante')
    return getComputedStyle(target).cursor
  })
  assert.match(cursor, new RegExp('^url\\("[^"]+/cursor-' + name + '-[\\w-]+\\.svg"\\) 12 12, ' + fallback[name] + '$'))
}

async function native(page) {
  assert.equal(await page.locator('.button-guide [data-cursor]').count(), 0)
  assert.ok(await page.locator('.example-frame button').evaluateAll(buttons =>
    buttons.length > 0 && buttons.every(b => !getComputedStyle(b).cursor.includes('url('))))
  assert.equal(await page.locator('.button-loading-text button').first().evaluate(b => getComputedStyle(b).cursor), 'progress')
}

try {
  const page = await open(1440)
  const frames = page.locator('.example-frame')
  assert.equal(await frames.count(), 8)
  const codeButtons = frames.locator(':scope > .loruni-collapse:last-child button')
  assert.equal(await codeButtons.count(), 16)
  assert.ok(await codeButtons.evaluateAll(buttons => buttons.every(b => b.closest('[data-cursor]') &&
    getComputedStyle(b).cursor.includes('/cursor-' + (b.hasAttribute('aria-expanded') ? 'expand' : 'hover') + '-'))))
  assert.equal(await frames.locator('button:not(:scope > .loruni-collapse:last-child button):not([data-cursor] button)').count(), 0)
  const toggles = frames.getByRole('button', { name: 'Mostra codice', exact: true })
  assert.equal(await toggles.count(), 8)
  assert.ok(await toggles.evaluateAll(items => items.every(el => el.closest('[data-cursor]'))))
  for (const toggle of await toggles.all()) {
    await toggle.hover()
    await settled(toggle, 'expand')
    await toggle.click()
    await settled(toggle, 'collapse')
    const copy = toggle.locator('xpath=ancestor::section[1]').getByRole('button', { name: /^Copia codice/ })
    await copy.hover()
    await settled(copy, 'hover')
    await toggle.click()
    await settled(toggle, 'expand')
  }
  const sample = page.locator('.button-loading-text button').first()
  await sample.hover()
  await settled(sample, 'loading')
  const icon = await sample.evaluate(b => getComputedStyle(b).cursor.split('"')[1])
  const image = await page.request.get(icon)
  assert.equal(image.status(), 200)
  const svg = await image.text()
  assert.match(svg, /width="24" height="24" viewBox="4 4 24 24"/)
  assert.match(svg, /<path id="mark"/)
  for (const frame of await frames.all()) {
    const buttons = frame.locator('[data-cursor] button')
    assert.ok(await buttons.evaluateAll(items => items.length && items.every(el => {
      const expected = el.ariaBusy === 'true' ? 'loading' : el.disabled ? 'disabled' :
        el.hasAttribute('aria-expanded') ? 'expand' : 'hover'
      return getComputedStyle(el).cursor.includes('/cursor-' + expected + '-')
    })))
    const button = buttons.first()
    await button.hover()
    const name = await button.evaluate(el => el.ariaBusy === 'true' ? 'loading' : el.disabled ? 'disabled' : 'hover')
    await settled(button, name)
  }
  for (const surface of ['Chiaro', 'Scuro']) {
    await setTheme(page, surface)
    const samples = await buttonReference(page, surface === 'Scuro' ? 'dark' : 'light')
    for (const name of ['loading', 'disabled']) {
      const group = page.locator(name === 'loading' ? '.button-loading-icon button' : '.button-disabled [data-example=disabled] button:disabled')
      assert.equal(await group.count(), name === 'loading' ? 3 : 4)
      for (const button of await group.all()) {
        await button.hover()
        await settled(button, name)
      }
    }
    const variants = samples.locator('.loading-variants button')
    assert.equal(await variants.count(), 4)
    for (const button of await variants.all()) {
      await button.hover()
      await settled(button, 'loading')
    }
    await samples.close()
  }
  const reference = await buttonReference(page, 'dark')
  const action = reference.locator('.button-load button').first()
  await action.hover()
  await settled(action, 'hover')
  await reference.mouse.down()
  await settled(action, 'press')
  await reference.mouse.up()
  await reference.locator('.button-load button[aria-busy=true]').waitFor()
  await settled(action, 'loading')
  await reference.locator('.button-load button[aria-busy=true]').waitFor({ state: 'detached' })
  await settled(action, 'hover')
  assert.match(await reference.locator('.button-load output').innerText(), /· 1$/)
  await reference.close()
  await sample.hover()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.button-guide [data-cursor]').first().waitFor({ state: 'detached' })
  await native(page)
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' })
  await native(page)
  await page.emulateMedia({ forcedColors: 'none' })
  await page.locator('.button-loading-text button').first().hover()
  await settled(sample, 'loading')
  for (const width of [390, 320]) {
    const mobile = await open(width)
    await native(mobile)
    const reference = await buttonReference(mobile)
    await reference.locator('.button-load button').first().tap()
    await reference.locator('.button-load button[aria-busy=true]').waitFor()
    assert.equal(await reference.locator('[data-cursor]').count(), 0)
    assert.equal(await reference.locator('.button-load button').first().evaluate(b => getComputedStyle(b).cursor), 'progress')
    await reference.close()
    await native(mobile)
    await mobile.close()
  }
  assert.deepEqual(errors, [])
  console.log('Button Cursor PASS · 8 anteprime, Chiaro/Scuro, mouse fermo, fallback e touch emulato')
} finally {
  await browser.close()
  await server?.close()
}
