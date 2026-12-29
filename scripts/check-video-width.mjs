import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', build: { outDir: resolve(process.argv[3] || 'dist-studio') },
  preview: { host: '127.0.0.1', port: 4826, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  // Keep the real 1600 px poster, tokens and fonts. Only the Studio bundle fails.
  let blocked = 0
  await page.route('**/assets/*.css', route => {
    blocked++
    return route.abort('failed')
  })
  await page.goto('http://127.0.0.1:4826/#componenti/video')
  await page.locator('.video-guide').waitFor()
  await page.locator('header').getByRole('radio', { name: 'Chiaro', exact: true }).evaluate(n => n.click())
  await page.waitForTimeout(740)
  assert.equal(blocked, 1)
  const clips = page.locator('.video-guide video')
  assert.equal(await clips.count(), 3)
  assert.equal(await clips.first().evaluate(async video => {
    const poster = new Image()
    poster.src = video.poster
    await poster.decode()
    return poster.naturalWidth
  }), 1600)

  async function checkFrame(state) {
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    const frames = await clips.evaluateAll(nodes => nodes.map(video => {
      const box = video.getBoundingClientRect()
      const parent = video.parentElement.getBoundingClientRect()
      return {
        width: box.width, height: box.height, visible: video.checkVisibility({ opacityProperty: true }),
        fits: box.left >= parent.left && box.right <= parent.right && box.left >= 0 && box.right <= innerWidth,
      }
    }))
    console.log(state, width, frames)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(frames.length, 3)
    for (const frame of frames) {
      assert.ok(frame.visible && frame.fits && frame.width > 0)
      assert.ok(Math.abs(frame.width / frame.height - 16 / 9) < .02)
    }
  }

  await checkFrame('Copertina')
  await page.getByRole('button', { name: 'Riproduci', exact: true }).first().press('Enter')
  await page.waitForFunction(() => document.querySelector('article video').currentTime > .25)
  await checkFrame('Riproduzione')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
