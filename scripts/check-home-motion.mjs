// After pnpm build, pass the path to an existing Playwright installation. No browser download.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ preview: { host: '127.0.0.1', port: 4188, strictPort: true }, logLevel: 'error' })
const url = 'http://127.0.0.1:4188/'
function localRequest(address, type) {
  if (address.startsWith(url) || address.startsWith('data:')) return true
  // Cursor transitions decode local SVG frames as images.
  return type === 'image' && address.startsWith('blob:') && new URL(address).origin === new URL(url).origin
}
assert.ok(localRequest('blob:' + url + 'frame', 'image'))
assert.ok(!localRequest('blob:' + url + 'frame', 'script'))
assert.ok(!localRequest('blob:http://127.0.0.1:4189/frame', 'image'))
assert.ok(!localRequest('https://example.org/frame', 'image'))
const failures = []
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const mobile = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile })
    const errors = []
    const requests = []
    const external = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    page.on('request', r => {
      requests.push(r.url())
      if (!localRequest(r.url(), r.resourceType())) external.push(r.url())
    })
    const check = (condition, name) => { if (!condition) failures.push(width + ' ' + name) }
    const nav = page.locator('#bar-nav')
    const buttons = page.locator('.bar-profile button')
    const moving = loc => loc.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.playState === 'running'))
    await page.goto(url)
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1400)
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'larghezza')
    if (mobile) {
      const toggle = page.locator('.bar-toggle')
      await toggle.tap()
      check(await nav.evaluate(el => getComputedStyle(el).clipPath !== 'none' && el.getAnimations().length > 0), 'origine menu')
      await page.waitForTimeout(430)
      check(await nav.isVisible(), 'menu aperto')
      await page.keyboard.press('Tab')
      check(await page.locator('#bar-nav a').first().evaluate(el => el === document.activeElement), 'Tab')
      await page.keyboard.press('Escape')
      check(await moving(nav), 'chiusura continua')
      await page.waitForTimeout(430)
      check(!await nav.isVisible() && await toggle.evaluate(el => el === document.activeElement), 'Esc e focus')
      await toggle.tap()
      await page.waitForTimeout(430)
      await page.touchscreen.tap(22, 410)
      await page.waitForTimeout(430)
      check(!await nav.isVisible(), 'tocco esterno')
    } else {
      const links = nav.locator('a')
      await links.first().hover()
      await page.waitForTimeout(450)
      await links.nth(1).hover()
      check(await moving(nav), 'spostamento linea')
      await links.first().hover()
      await page.waitForTimeout(450)
      const link = await links.first().boundingBox()
      const line = await nav.locator('.bar-indicator').evaluateAll(nodes => nodes[0]?.getBoundingClientRect())
      check(line && Math.abs(line.x - link.x) < 1 && Math.abs(line.width - link.width) < 1, 'arrivo linea')
    }
    await page.getByRole('button', { name: 'Foto successiva' }).click()
    check(await moving(page.locator('.bar-track')), 'avanzamento')
    await page.getByRole('button', { name: 'Foto precedente' }).click()
    await page.waitForTimeout(850)
    check(await page.locator('.bar-photos img').evaluateAll(images => images.map(i => getComputedStyle(i).opacity).join() === '1,0,0'), 'ritorno galleria')
    await buttons.first().click()
    check(await moving(page.locator('.bar-profile').first()), 'apertura profilo')
    await buttons.last().focus()
    await page.keyboard.press('Enter')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForTimeout(70)
    check(!await moving(page.locator('.loruni-bar')), 'arresto live')
    check(await buttons.last().getAttribute('aria-expanded') === 'true' && await page.locator('#gusto-2').isVisible(), 'profilo da tastiera')
    check(await page.locator('#cocktail img[alt*="olive"]').evaluateAll(list => list.some(img => img.naturalWidth && getComputedStyle(img).opacity === '1')), 'foto coerente')
    await buttons.last().click()
    check(!await moving(page.locator('.loruni-bar')) && await page.locator('.bar-profile [aria-expanded=true]').count() === 0, 'chiusura ridotta')
    await page.locator('a[href^="mailto"]').focus()
    check(!requests.some(r => r.includes('-policy')), 'nessuna anticipazione senza intenzione')
    const privacy = page.locator('footer a[href="/privacy-policy"]')
    await privacy.focus()
    await privacy.hover()
    await page.waitForTimeout(350)
    check(requests.filter(r => r === url + 'privacy-policy').length === 1 && !requests.includes(url + 'cookie-policy'), 'una sola anticipazione locale')
    await privacy.click()
    check(await page.locator('.legal-main').isVisible() && !await moving(page.locator('.legal-main')), 'informativa ridotta')
    check(!errors.length, 'console ' + errors.join())
    check(external.length === 0, 'richieste esterne')
    await page.close()
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
assert.deepEqual(failures, [])
console.log('Home verificata a 1440, 390 e 320 px.')
