import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4403, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4403/#'
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const options = { viewport: { width, height }, hasTouch: width < 700 }
    const page = await browser.newPage(options)
    await page.goto(url + 'componenti/button')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(700)
    for (const target of ['dark', 'light']) {
      const result = await page.evaluate(async value => {
        const frames = []
        const properties = new Set()
        const start = performance.now()
        document.querySelector('header input[type=radio][value=' + value + ']').click()
        const transition = document.activeViewTransition
        await transition.ready
        const ready = performance.now() - start
        for (const animation of document.getAnimations()) {
          if (!animation.effect?.pseudoElement?.includes('view-transition')) continue
          for (const frame of animation.effect.getKeyframes()) {
            for (const key of Object.keys(frame)) properties.add(key)
          }
        }
        let raf
        const sample = t => { frames.push(t); raf = requestAnimationFrame(sample) }
        raf = requestAnimationFrame(sample)
        await transition.finished
        cancelAnimationFrame(raf)
        const gaps = frames.slice(1).map((t, i) => t - frames[i]).sort((a, b) => a - b)
        return { ready: Math.round(ready), frames: frames.length, p95: Math.round(gaps[Math.floor(gaps.length * .95)]),
          properties: [...properties], surface: document.documentElement.dataset.surface }
      }, target)
      console.log(width, target, result)
      assert.equal(result.surface, target)
      assert.ok(result.frames > 2)
      for (const key of ['transform', 'opacity', 'filter']) assert.ok(result.properties.includes(key), key)
      assert.ok(!result.properties.some(key => /mask|background|theme-front/i.test(key)))
    }
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
