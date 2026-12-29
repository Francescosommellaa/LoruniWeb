// After both builds. Compare stdout on the two revisions in the same Chrome environment.
import { createRequire } from 'node:module'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const site = await preview({ preview: { host: '127.0.0.1', port: 4292, strictPort: true }, logLevel: 'error' })
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700, reducedMotion: 'reduce' })
    await page.goto('http://127.0.0.1:4292/')
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.evaluate(() => document.fonts.ready)
    if (width < 700) await page.locator('.bar-toggle').tap()
    await page.waitForTimeout(500)
    for (const selector of ['.bar-scroll', '#bar .bar-link', '.bar-cta', '.bar-contact', '.bar-top', '.bar-gallery button:first-of-type']) {
      const control = page.locator(selector)
      assert.ok(await control.isVisible(), selector)
      const measurements = await control.evaluate(el => [el, ...el.querySelectorAll('svg, .scia, canvas')].map(node => {
        const { x, y, width, height } = node.getBoundingClientRect()
        const { font, borderRadius, color, backgroundColor, gap, padding, margin, transition } = getComputedStyle(node)
        return [x, y, width, height, font, borderRadius, color, backgroundColor, gap, padding, margin, transition]
      }))
      console.log(width, selector, JSON.stringify(measurements))
    }
    await page.close()
  }
} finally {
  await browser.close()
  await site.close()
}
