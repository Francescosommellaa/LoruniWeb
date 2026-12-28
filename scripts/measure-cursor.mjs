// Diagnostic only. Animation frame intervals do not measure physical cursor latency.
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4198, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4198/') + '#componenti/cursor'

async function measure(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  await page.goto(url)
  await page.waitForTimeout(500)
  const stage = page.locator('.smoke-stage')
  const box = await stage.boundingBox()
  const x = box.x + box.width * .61
  const y = box.y + box.height * .45
  await page.evaluate(() => {
    let last = performance.now()
    const gaps = []
    function sample(now) {
      gaps.push(now - last)
      last = now
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
    window.frameGaps = gaps
  })
  for (let i = 0; i < 75; i++) {
    await page.waitForTimeout(15)
    await page.mouse.move(x + Math.cos(i / 6) * 120, y + Math.sin(i / 6) * 90)
  }
  const gaps = await page.evaluate(() => window.frameGaps)
  console.log({ frames: gaps.length, maxMs: Math.round(Math.max(...gaps)),
    over15Ms: gaps.filter(n => n > 15).map(Math.round) })
}

try {
  for (let n = 0; n < 5; n++) {
    const browser = await chromium.launch({ channel: 'chrome' })
    try {
      await measure(browser)
    } finally {
      await browser.close()
    }
  }
} finally {
  await server?.close()
}
