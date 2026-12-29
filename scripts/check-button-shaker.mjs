import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4200, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4200/') + '#componenti/button'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const loading = page.locator('.button-load')
  await loading.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(420)
  const samples = page.locator('.button-states [aria-busy="true"]')
  assert.equal(await samples.count(), 4)
  assert.equal(await samples.locator('svg.button-shaker').count(), 4)
  for (const size of ['small', 'medium', 'large']) {
    const button = loading.locator('[data-size=' + size + ']')
    await button.scrollIntoViewIfNeeded()
    const before = await loading.locator('output').innerText()
    const bounds = await button.boundingBox()
    await button.click()
    assert.deepEqual(await button.boundingBox(), bounds)
    const shaker = button.locator('svg.button-shaker')
    assert.ok(await shaker.isVisible())
    assert.equal(await shaker.getAttribute('aria-hidden'), 'true')
    assert.ok(await button.and(page.getByRole('button', { name: 'Continua', exact: true })).isVisible())
    assert.equal(await button.getAttribute('aria-busy'), 'true')
    assert.equal(await button.getAttribute('aria-disabled'), 'true')
    await button.focus()
    await page.keyboard.press('Enter')
    await button.evaluate(el => el.click())
    assert.equal(await loading.locator('output').innerText(), before)
    const positions = await shaker.evaluate(async svg => {
      const poses = []
      const animation = svg.getAnimations()[0]
      animation.pause()
      for (let i = 0; i < 16; i++) {
        animation.currentTime = animation.effect.getTiming().duration * i / 16
        await new Promise(requestAnimationFrame)
        poses.push(getComputedStyle(svg).transform)
      }
      animation.play()
      return new Set(poses).size
    })
    assert.ok(positions > 4, 'movimento visibile dello shaker')
    assert.deepEqual(await button.boundingBox(), bounds)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.ok(await shaker.isVisible())
    assert.equal(await page.locator('svg.button-shaker').evaluateAll(nodes =>
      nodes.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
    assert.ok(await button.evaluate(el => el === document.activeElement))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.ok(await shaker.evaluate(svg => svg.getAnimations().some(a => a.playState === 'running')))
    await shaker.waitFor({ state: 'detached', timeout: 3500 })
    assert.equal(await button.locator('svg.button-shaker').count(), 0)
    assert.ok(await button.isEnabled())
    assert.notEqual(await loading.locator('output').innerText(), before)
  }
  console.log('Shaker, tre taglie, quattro varianti, blocco e movimento ridotto OK', url)
} finally {
  await browser.close()
  await server?.close()
}
