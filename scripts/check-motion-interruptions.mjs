// Interrupt the real transition halfway through a gesture, even on a fast renderer.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4394, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 940 } })
const failures = []

async function interrupt(target, property, final) {
  const started = await target.evaluate((el, name) => {
    const transition = el.getAnimations({ subtree: true }).find(a => a.transitionProperty === name)
    if (!transition) return false
    transition.pause()
    transition.currentTime = transition.effect.getTiming().duration / 2
    return true
  }, property)
  assert.ok(started, 'Transizione iniziale ' + property)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const pending = el => el.getAnimations({ subtree: true }).map(a => a.transitionProperty || a.animationName)
  const remaining = await target.evaluate(pending)
  const settled = await target.evaluate(final)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const replay = await target.evaluate(pending)
  if (remaining.length || !settled || replay.length) failures.push({ property, remaining, settled, replay })
}

try {
  await page.goto('http://127.0.0.1:4394/#fondamenti/movimento')
  await page.locator('.scia-study').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(360)
  await page.locator('.scroll-header').evaluate(el => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Testata senza transitionrun')), 2000)
    function started(event) {
      if (event.target !== el || event.propertyName !== 'translate') return
      clearTimeout(timer)
      el.removeEventListener('transitionrun', started)
      resolve()
    }
    el.addEventListener('transitionrun', started)
    window.scrollTo(0, 800)
  }))
  await interrupt(page.locator('.scroll-header'), 'translate', el => el.getBoundingClientRect().bottom <= 0)

  for (const link of await page.locator('.scia-study a').all()) {
    await link.hover()
    await page.mouse.down()
    await interrupt(link.locator('.scia'), 'height', el =>
      getComputedStyle(el, '::after').height === '2px' && getComputedStyle(el).getPropertyValue('--scia-progress') === '1')
    await page.mouse.move(1, 1)
    await page.mouse.up()
  }

  for (const sample of await page.locator('.nebbia-study p').all()) {
    const line = await sample.evaluate(el => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getClientRects()[0]
    })
    await page.mouse.move(line.x + 8, line.y + line.height / 2)
    await page.mouse.down()
    await page.mouse.move(line.x + 150, line.y + line.height / 2, { steps: 8 })
    await page.waitForTimeout(80)
    await page.mouse.up()
    await interrupt(page.locator('.nebbia'), 'opacity', el =>
      getComputedStyle(el, '::after').opacity === '0' && el.childElementCount > 0 && !!getSelection().toString())
  }
  assert.deepEqual(failures, [])
  console.log('Testata, Scia e Nebbia sui due fondi · arresto e ripristino OK')
} finally {
  await browser.close()
  await server.close()
}
