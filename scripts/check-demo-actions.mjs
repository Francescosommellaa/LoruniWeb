import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { simulate } from './demo-actions.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4491, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4491/'
const browser = await chromium.launch({ channel: 'chrome' })

function checkDestinations(route, entries) {
  if (route === '#componenti/cursor') {
    assert.deepEqual(entries, [
      ['card', '#componenti/video', '_blank', null],
      ['link', '#ricetta', null, null],
      ['email', 'mailto:bar@example.invalid', null, null],
      ['phone', 'tel:+12025550123', null, null],
      ['download', '/favicon.ico', null, 'loruni.ico'],
    ])
    return
  }
  for (const [, href] of entries) {
    assert.match(href, /^(#(?!componenti|fondamenti|panoramica).+|https:\/\/example\.invalid\/.+)$/)
  }
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('download', () => errors.push('Download'))
    page.context().on('page', () => errors.push('Nuova scheda'))
    await page.context().route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === new URL(base).origin) return route.continue()
      errors.push(url.origin)
      return route.abort()
    })
    await page.goto(base + '#componenti')
    const entries = page.locator('main a[href^="#componenti/"]')
    await entries.first().waitFor()
    const routes = await entries.evaluateAll(nodes => nodes.map(a => a.hash))
    assert.equal(routes.length, 50)
    assert.ok(routes.includes('#componenti/icon-circle'))
    assert.ok(routes.includes('#componenti/label'))
    assert.ok(routes.includes('#componenti/empty-state'))
    assert.ok(routes.includes('#componenti/error'))
    assert.ok(routes.includes('#componenti/badge'))
    assert.ok(routes.includes('#componenti/choicebox'))
    assert.ok(routes.includes('#componenti/avatar'))
    assert.ok(routes.includes('#componenti/video'))
    assert.ok(routes.includes('#componenti/filtri'))
    assert.ok(routes.includes('#componenti/mostra-altro'))
    assert.ok(routes.includes('#componenti/status-dot'))
    assert.ok(routes.includes('#componenti/tooltip'))
    assert.ok(routes.includes('#componenti/toast'))
    assert.ok(routes.includes('#componenti/split-button'))
    assert.ok(routes.includes('#componenti/shaker'))
    assert.ok(routes.includes('#componenti/skeleton'))
    assert.ok(routes.includes('#componenti/modal'))
    assert.ok(routes.includes('#componenti/foglio'))
    assert.ok(routes.includes('#componenti/destructive-action-modal'))
    assert.ok(routes.includes('#componenti/destructive-confirmation-input'))
    assert.ok(routes.includes('#componenti/separatore'))
    assert.ok(routes.includes('#componenti/griglia'))
    assert.ok(routes.includes('#componenti/scroller'))
    assert.ok(routes.includes('#componenti/misura'))
    assert.ok(routes.includes('#componenti/progress-bar'))
    assert.ok(routes.includes('#componenti/feedback'))
    assert.ok(routes.includes('#componenti/fieldset'))
    const covered = []
    for (const route of routes) {
      await page.goto(base + route)
      await page.locator('main article h1').waitFor()
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(document.querySelector('main article').getAnimations().map(a => a.finished))
      })
      if (route === '#componenti/banner') {
        const demo = page.locator('[aria-labelledby="componenti/banner/collegamento"]')
        assert.equal(await page.locator('article [role=combobox]').count(), 0)
        const program = demo.getByRole('link', { name: 'Vedi programma', exact: true })
        assert.ok(await program.isVisible())
        assert.equal(await program.getAttribute('href'), '#programma')
      }
      const links = page.locator('main article a[href]:not(.components-link):visible')
      if (route === '#componenti/separatore') {
        assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => a.hash)), ['#cocktail', '#analcolici'])
      }
      if (await links.count()) covered.push(route)
      const destinations = []
      for (const link of await links.all()) {
        await simulate(link, a => touch ? a.tap() : a.click())
        await simulate(link, a => a.press('Enter'))
        if (!touch) {
          await simulate(link, a => a.click({ modifiers: ['Control'] }))
          await simulate(link, a => a.click({ modifiers: ['Shift'] }))
          await simulate(link, a => a.click({ button: 'middle' }))
        }
        destinations.push(await link.evaluate(a => [
          a.closest('[data-preview]')?.dataset.preview, a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('download'),
        ]))
      }
      checkDestinations(route, destinations)
      if (route === '#componenti/cursor') {
        assert.throws(() => checkDestinations(route, destinations.slice(0, -1)), assert.AssertionError)
        for (const [index, entry] of destinations.entries()) {
          const wrong = destinations.with(index, [entry[0], '#altra-destinazione', entry[2], entry[3]])
          assert.throws(() => checkDestinations(route, wrong), assert.AssertionError)
          if (entry[0] !== 'link') {
            assert.throws(() => checkDestinations('#componenti/link', [entry]), assert.AssertionError)
          }
        }
      }
      assert.equal(page.url(), base + route)
      assert.deepEqual(errors, [])
    }
    assert.deepEqual(covered, ['link', 'navigation-link', 'breadcrumbs', 'error', 'banner', 'separatore', 'empty-state', 'badge', 'cursor'].map(s => '#componenti/' + s))
    await page.close()
    console.log(width, '50 schede, attivazioni locali senza navigazione o richieste esterne OK')
  }
} finally {
  await browser.close()
  await server?.close()
}
