import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4693, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 700 })
    const errors = []
    page.on('requestfailed', r => errors.push(r.url()))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    await page.goto('http://127.0.0.1:4693/#componenti/scroller')
    const rails = page.locator('.scroller-content')
    await rails.first().waitFor()
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      assert.equal(await rails.count(), 5)
      for (const rail of await rails.all()) {
        await rail.evaluate(n => n.scrollIntoView({ block: 'center' }))
        const photos = rail.locator('img')
        assert.equal(await photos.count(), 6, 'sei immagini per esempio')
        const urls = await photos.evaluateAll(async nodes => {
          await Promise.all(nodes.map(n => n.decode()))
          return nodes.filter(n => n.naturalWidth === 512 && n.naturalHeight === 512 &&
            n.hasAttribute('alt') && (n.alt || n.parentElement.innerText.trim()) &&
            n.width > 0 && n.height > 0 && n.checkVisibility({ opacityProperty: true }) &&
            new URL(n.src).origin === location.origin && getComputedStyle(n).objectFit === 'cover'
          ).map(n => n.src)
        })
        assert.equal(new Set(urls).size, 6)
        for (const photo of [photos.first(), photos.last()]) {
          assert.ok(await photo.evaluate(n => {
            n.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
            const box = n.getBoundingClientRect()
            return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === n
          }), 'prima e ultima foto raggiungibili')
        }
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width, 'px · sei immagini locali, cinque esempi, chiaro e scuro OK')
  }
} finally {
  await browser.close()
  await server.close()
}
