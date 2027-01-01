import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4193, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4193/') + '#componenti/cursor'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
  await page.goto(url)
  const link = page.locator('[data-preview=link] a')
  await link.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await link.hover()
  // Keep the pointer over the nested label while the destination changes.
  const cursor = () => page.evaluate(() => getComputedStyle([...document.querySelectorAll(':hover')].at(-1)).cursor)
  const check = async name => {
    await page.waitForTimeout(200)
    const actual = await cursor()
    assert.ok(actual.includes('/cursor-' + name + '-') && !actual.includes('blob:') && actual.includes(') 12 12,'), name + ' · ' + actual)
  }
  await check('link')
  for (const [attrs, expected] of [
    [{ target: '_blank' }, 'card'],
    [{ target: '_self', href: new URL('#ricetta', url).href }, 'link'],
    [{ href: '/altra-pagina' }, 'card'],
    [{ href: '?carta=estate' }, 'card'],
    [{ href: 'https://example.invalid/profilo' }, 'card'],
    [{ href: '#ricetta', 'data-card': '' }, 'link'],
    [{ href: 'mailto:bar@example.invalid' }, 'email'],
    [{ href: 'tel:+12025550123' }, 'phone'],
    [{ href: '/carta.pdf', download: '' }, 'download'],
    [{ 'aria-disabled': 'true' }, 'disabled'],
  ]) {
    await link.evaluate((a, changes) => {
      for (const [key, value] of Object.entries(changes)) a.setAttribute(key, value)
    }, attrs)
    await check(expected)
  }
  const action = page.locator('[data-preview=press] button')
  await action.hover()
  await check('hover')
  await action.evaluate(button => button.setAttribute('aria-haspopup', 'dialog'))
  await check('next')
  await action.evaluate(button => { button.disabled = true })
  await check('disabled')
  for (const preference of [{ reducedMotion: 'reduce' }, { reducedMotion: 'no-preference', forcedColors: 'active' }]) {
    await page.emulateMedia(preference)
    await page.waitForFunction(() => !document.querySelector('[data-cursor]'))
    assert.doesNotMatch(await cursor(), /url\(/)
  }
  assert.equal(page.url(), url)
  assert.deepEqual(errors, [])
  console.log('Cursor PASS, destinazione reale, aggiornamento a mouse fermo, priorità e fallback')
} finally {
  await browser.close()
  await server?.close()
}
