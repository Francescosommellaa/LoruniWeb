import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4421, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    for (const system of ['dark', 'light']) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
        colorScheme: system, reducedMotion: 'no-preference' })
      await page.goto('http://127.0.0.1:4421/#componenti/button')
      await setTheme(page, 'dark')
      await page.addInitScript(() => {
        window.framesOnLoad = new Promise(resolve => {
          const samples = []
          function sample() {
            const bar = document.querySelector('header.scroll-header')
            if (bar) {
              samples.push([getComputedStyle(bar).backgroundColor, getComputedStyle(document.body).backgroundColor])
            }
            if (samples.length < 24) requestAnimationFrame(sample)
            else resolve(samples)
          }
          requestAnimationFrame(sample)
        })
      })
      for (const route of ['componenti/button', 'componenti/button/loading', 'fondamenti/movimento']) {
        await page.goto('http://127.0.0.1:4421/#' + route)
        await page.reload()
        await page.locator('header.scroll-header').waitFor()
        const samples = await page.evaluate(() => window.framesOnLoad)
        assert.equal(samples.length, 24)
        const mismatch = samples.findIndex(([bar, body]) => bar !== body || body !== 'rgb(29, 29, 33)')
        assert.equal(mismatch, -1, JSON.stringify({ width, system, route, mismatch, sample: samples[mismatch] }))
      }
      console.log(width, system, '· 3 ricariche, 24 fotogrammi coerenti per pagina')
      await page.close()
    }
  }
} finally {
  await browser.close()
  await server.close()
}
