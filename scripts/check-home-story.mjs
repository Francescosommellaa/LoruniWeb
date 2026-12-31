// After pnpm build, pass an existing Playwright installation. No browser download.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const failures = []

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const check = (ok, message) => { if (!ok) failures.push(width + ' · ' + message) }
    const activate = control => touch ? control.tap() : control.press('Enter')
    const gallery = page.getByRole('group', { name: 'Fotografie dei cocktail' })
    const previous = gallery.getByRole('button', { name: 'Foto precedente' })
    const next = gallery.getByRole('button', { name: 'Foto successiva' })
    const cta = page.getByRole('link', { name: 'Esplora i cocktail' })
    const profile = name => page.getByRole('button', { name, exact: true })
    const seen = locator => locator.evaluateAll(nodes => nodes.some(el => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        width > 0 && height > 0 && x >= 0 && x + width <= innerWidth && y >= 0 && y + height <= innerHeight &&
        el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
    }))
    const photo = area => page.locator(area + ' img').evaluateAll(nodes => nodes
      .filter(el => el.naturalWidth && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map(el => new URL(el.currentSrc).pathname).join())
    page.on('pageerror', e => failures.push(e.message))
    await page.goto(server.resolvedUrls.local[0])
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1400)
    check(await seen(cta) && await seen(previous) && await seen(next), 'azioni in apertura')
    check(await seen(gallery.getByText('Fruttato', { exact: true })) &&
      await photo('.bar-photos') === '/home/coppa.webp', 'nome e foto iniziali')

    await activate(previous)
    await activate(next)
    await activate(previous)
    await page.waitForTimeout(1100)
    check(await seen(gallery.getByText('Secco', { exact: true })) &&
      await photo('.bar-photos') === '/home/olive.webp', 'inversione della galleria')
    await activate(cta)
    await page.waitForURL('**/#cocktail')
    await page.waitForTimeout(1500)
    check(await seen(profile('Secco')) && await profile('Secco').getAttribute('aria-expanded') === 'true' &&
      await seen(page.getByText(/Il vetro freddissimo/)) && await photo('.bar-detail') === '/home/olive.webp',
    'il percorso dalla galleria apre il gusto mostrato')

    await activate(profile('Amaro'))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForTimeout(100)
    check(await seen(page.getByText(/Il profumo di una scorza/)) &&
      await photo('.bar-detail') === '/home/scorza.webp', 'arresto sulla nuova scelta')
    await activate(profile('Amaro'))
    check(!await page.locator('.bar-profile [aria-expanded=true]').count() &&
      !await seen(page.getByText(/Il profumo di una scorza/)) &&
      await photo('.bar-detail') === '/home/scorza.webp', 'chiusura senza cambiare foto')
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    check(await seen(gallery.getByText('Amaro', { exact: true })) &&
      await photo('.bar-photos') === '/home/scorza.webp', 'ritorno alla galleria')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForTimeout(180)
    check(await page.locator('h1').evaluate(title => [...title.children].every(el =>
      getComputedStyle(el).transform === 'none' && getComputedStyle(el).opacity === '1')), 'nessun replay al ripristino')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
assert.deepEqual(failures, [])
console.log('PASS · Galleria, profili e movimento a 1440, 390 e 320 px')
