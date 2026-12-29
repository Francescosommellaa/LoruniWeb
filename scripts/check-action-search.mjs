import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4575, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    page.setDefaultTimeout(4000)
    const activate = el => touch ? el.tap() : el.click()
    await page.goto('http://127.0.0.1:4575/#componenti/button')
    const open = page.getByRole('button', { name: 'Cerca', exact: true })
    const panel = page.getByRole('dialog', { name: 'Cerca nello Studio' })
    const input = panel.getByRole('searchbox')
    const clear = panel.getByRole('button', { name: 'Cancella ricerca' })
    const results = panel.locator('.search-results')
    const links = panel.getByRole('link')
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      await activate(open)
      await panel.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
      const all = await links.count()
      assert.ok(all > 0 && await clear.isHidden())
      const initialWidth = (await input.boundingBox()).width
      await input.fill('button')
      assert.equal(await clear.count(), 1, 'Una sola X accessibile per cancellare la ricerca')
      assert.equal(await clear.locator('svg.action-cross').count(), 1)
      assert.ok(await clear.evaluate(el => el.matches('.action-button.action-remove')))
      await clear.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
      assert.ok(await clear.locator('svg').evaluate(el => el.checkVisibility({ opacityProperty: true }) &&
        el.getBoundingClientRect().width > 0))
      const rect = await clear.boundingBox()
      assert.ok(rect.width >= 48 && rect.height >= 48)
      assert.equal((await input.boundingBox()).width, initialWidth)
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth))
      assert.ok(await links.count() < all)
      await results.evaluate(el => { el.scrollTop = el.scrollHeight })
      assert.ok(await results.evaluate(el => el.scrollTop > 0))
      await activate(clear)
      assert.ok(await input.evaluate(el => el === document.activeElement && !el.value))
      assert.equal(await links.count(), all)
      assert.equal(await results.evaluate(el => el.scrollTop), 0)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await input.fill('nessun-risultato-xyz')
      assert.equal(await links.count(), 0)
      await page.keyboard.press('Tab')
      assert.ok(await clear.evaluate(el => el === document.activeElement && !el.getAnimations({ subtree: true }).length))
      await page.keyboard.press('Enter')
      assert.ok(await input.evaluate(el => el === document.activeElement && !el.value))
      assert.ok(await clear.isHidden())
      assert.equal(await links.count(), all)
      await page.keyboard.press('Escape')
      assert.ok(await panel.isHidden() && await open.evaluate(el => el === document.activeElement))
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    console.log(width, 'Cerca, X condivisa, risultati, focus, tastiera e movimento ridotto OK')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
