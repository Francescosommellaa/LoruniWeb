import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 51254, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:51254/'
const browser = await chromium.launch({ channel: 'chrome' })

function layout(card) {
  const box = card.getBoundingClientRect()
  const parts = [card.querySelector('svg[aria-hidden=true]'), card.querySelector('h3'),
    card.querySelector('p'), card.querySelector('button')].filter(Boolean)
  const rects = parts.map(el => el.getBoundingClientRect())
  return {
    visible: parts.every(el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) &&
      box.left >= 0 && box.right <= innerWidth && card.scrollWidth <= card.clientWidth,
    centered: rects.every((r, i) => Math.abs(r.left + r.right - box.left - box.right) < 2 &&
      r.top >= (i ? rects[i - 1].bottom : box.top) && r.bottom <= box.bottom),
    background: getComputedStyle(card).backgroundColor,
    icon: rects[0].width,
    focusable: card.tabIndex >= 0,
  }
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(base).origin) errors.push(r.url()) })
  await page.goto(base + '#componenti/error')
  const guide = page.locator('article.error-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  const cards = guide.locator('.loruni-error[data-variant="card"]')
  assert.equal(await cards.count(), 2, 'Card e Card con azione nella guida Error')
  const demo = id => guide.locator('section[aria-labelledby="componenti/error/' + id + '"] .example-row')
  const plain = demo('card')
  const active = demo('card-azione')
  const retry = active.getByRole('button', { name: 'Riprova', exact: true })
  const reset = active.getByRole('button', { name: 'Mostra errore', exact: true })
  const icon = active.locator('.loruni-error > svg')
  const activate = el => touch ? el.tap() : el.press('Enter')
  const colors = []
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await guide.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
    assert.equal(await plain.locator('button, a, [tabindex]').count(), 0)
    assert.equal(await active.getByRole('button').count(), 1)
    assert.ok(await plain.getByRole('heading', { level: 3, name: 'Foto non disponibile' }).isVisible())
    assert.ok(await active.getByRole('heading', { level: 3, name: 'Ricetta non caricata' }).isVisible())
    for (const card of await cards.all()) {
      assert.ok(await card.locator('p').isVisible())
      assert.ok((await card.locator('p').innerText()).trim().length > 0)
      const state = await card.evaluate(layout)
      assert.ok(state.visible && state.centered && !state.focusable, JSON.stringify(state))
      assert.equal(state.icon, 32)
      assert.notEqual(state.background, 'rgba(0, 0, 0, 0)')
      colors.push(state.background)
    }
    await activate(retry)
    const busy = active.locator('button[aria-busy="true"]')
    assert.equal(await busy.getAttribute('aria-disabled'), 'true')
    if (!touch) assert.ok(await busy.evaluate(el => el === document.activeElement))
    await busy.press('Space')
    assert.ok(await busy.isVisible())
    await reset.waitFor()
    assert.equal(await active.locator('.loruni-error:visible').count(), 0)
    assert.match(await active.locator('[aria-live="polite"]').innerText(), /Luna/)
    if (!touch) assert.ok(await reset.evaluate(el => el.matches(':focus-visible')))
    await activate(reset)
    assert.ok(await retry.isVisible())
    if (!touch) assert.ok(await retry.evaluate(el => el.matches(':focus-visible')))
    const frames = await icon.evaluate(el => {
      const [motion] = el.getAnimations()
      motion.pause()
      return [.25, .75].map(t => {
        motion.currentTime = motion.effect.getTiming().duration * t
        return el.getBoundingClientRect().width
      })
    })
    assert.ok(frames[0] < frames[1] && frames[1] < 32)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal((await icon.boundingBox()).width, 32)
    await activate(retry)
    await activate(reset)
    assert.equal(await icon.evaluate(el => el.getAnimations().length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await icon.evaluate(el => el.getAnimations().length), 0)
    // Completing a retry must not take focus back from the next control.
    await retry.press('Enter')
    await page.keyboard.press('Tab')
    const toggle = guide.locator('section[aria-labelledby="componenti/error/card-azione"]')
      .getByRole('button', { name: 'Mostra codice', exact: true })
    assert.ok(await toggle.evaluate(el => el === document.activeElement))
    await reset.waitFor()
    assert.ok(await toggle.evaluate(el => el === document.activeElement))
    await reset.press('Enter')
    assert.equal(page.url(), base + '#componenti/error')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  assert.notEqual(colors[0], colors[2])
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Error Card, due temi, centratura, riprova, focus e movimento OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    try { await check(...size) } catch (error) {
      console.error(size, error)
      process.exitCode = 1
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
