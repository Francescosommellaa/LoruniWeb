// Check the first hover before the compositor has presented the next frame.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

// Chrome can expose the same timestamp as 579.3 and 579.3000000000001 ms.
const micros = ms => Math.round(ms * 1000)
function started(start, pending, frame) {
  assert.equal(pending, false)
  assert.ok(Number.isFinite(start) && Number.isFinite(frame))
  assert.ok(micros(start) <= micros(frame), 'Avvio successivo al fotogramma')
}
started(579.3000000000001, false, 579.3)
assert.throws(() => started(579.301, false, 579.3), assert.AssertionError)
assert.throws(() => started(579.3, true, 579.3), assert.AssertionError)
assert.throws(() => started(null, false, 579.3), assert.AssertionError)

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4407, strictPort: true }, logLevel: 'error',
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto('http://127.0.0.1:4407/#componenti/navigation-link')
  const back = page.locator('.components-link')
  await back.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await back.evaluate(link => {
    window.firstWave = new Promise(resolve => {
      function record(event) {
        if (event.propertyName !== '--button-front') return
        link.removeEventListener('transitionrun', record)
        const times = link.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition)
          .map(a => [a.transitionProperty, a.startTime, a.effect.getTiming().duration, a.pending])
        resolve({ frame: document.timeline.currentTime, times })
      }
      link.addEventListener('transitionrun', record)
    })
  })
  await back.hover()
  // The article itself moves during entry. Read both rectangles in the same frame.
  const relativeBox = () => back.evaluate(link => {
    const article = link.closest('article').getBoundingClientRect()
    const { x, y, width, height } = link.getBoundingClientRect()
    return { x: x - article.x, y: y - article.y, width, height }
  })
  const rest = await relativeBox()
  await page.waitForFunction(() => window.firstWave, null, { timeout: 2000 })
  const { frame, times } = await page.evaluate(() => window.firstWave)
  console.log('Primo passaggio Ghost', frame, times)
  for (const [name, duration] of [['--button-front', 560], ['background-color', 650], ['translate', 210]]) {
    const transition = times.find(([property]) => property === name)
    assert.ok(transition, name)
    assert.equal(transition[2], duration)
    started(transition[1], transition[3], frame)
  }
  await page.waitForTimeout(720)
  assert.equal(await back.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(229, 229, 229)')
  assert.deepEqual(await relativeBox(), rest)
  await page.mouse.move(0, 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await back.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
} finally {
  await browser.close()
  await server.close()
}
