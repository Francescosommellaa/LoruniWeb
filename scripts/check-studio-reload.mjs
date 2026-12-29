import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4402, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4402/#'
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const options = { viewport: { width, height }, hasTouch: width < 700 }
    const page = await browser.newPage(options)
    const header = page.locator('header')
    const check = async () => {
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(600)
      assert.equal((await header.boundingBox()).y, 0, page.url())
      assert.ok(await header.getByRole('button', { name: 'Cerca' }).evaluate(el => {
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      }))
    }
    for (const route of ['fondamenti/movimento', 'componenti/button', 'componenti/button/loading']) {
      await page.goto(url + route)
      await check()
      await page.evaluate(() => scrollBy(0, 720))
      await page.waitForTimeout(450)
      const hidden = await header.boundingBox()
      assert.ok(hidden.y + hidden.height <= 0)
      await page.reload()
      await check()
      if (route.endsWith('/loading')) {
        const heading = await page.locator('h2:focus').boundingBox()
        assert.ok(heading.y >= (await header.boundingBox()).height && heading.y + heading.height < height)
      }
    }
    await page.close()
    console.log(width, 'testata visibile e raggiungibile dopo la ricarica e sulle ancore OK')
  }
} finally {
  await browser.close()
  await server.close()
}
