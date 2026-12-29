import { buttonReference } from './button-reference.mjs'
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
  await page.locator('.button-loading').waitFor()
  const shakers = page.locator('.button-loading button')
  assert.equal(await shakers.count(), 6)
  assert.equal(await page.locator('.button-load, .button-load-icon').count(), 0)
  for (const button of await shakers.all()) {
    assert.ok(await button.isDisabled())
    assert.equal(await button.getAttribute('aria-busy'), 'true')
    assert.ok(await button.locator('.button-shaker').isVisible())
    await button.evaluate(el => el.click())
    assert.equal(await button.getAttribute('aria-disabled'), 'true')
    assert.equal(await button.locator('.lucide-check').count(), 0)
  }
  const glyphs = page.locator('.button-loading .button-shaker')
  const running = svg => svg.getAnimations().some(a => a.playState === 'running')
  for (const glyph of await glyphs.all()) assert.ok(await glyph.evaluate(running))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await glyphs.evaluateAll(nodes => nodes.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
  assert.equal(await page.locator('.button-loading .button-shaker:visible').count(), 6)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const glyph of await glyphs.all()) assert.ok(await glyph.evaluate(running))
  const reference = await buttonReference(page)
  const loading = reference.locator('.button-load')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(420)
  const iconOnly = reference.locator('.button-load-icon')
  assert.equal(await iconOnly.locator('button[data-icon-only]').count(), 3)
  for (const kind of ['text', 'icon']) {
    const group = page.locator('.button-loading-' + kind + ' [data-variant=primary][aria-busy=true]')
    assert.deepEqual(await group.evaluateAll(items => items.map(b => b.dataset.size)), ['small', 'medium', 'large'])
    for (const item of await group.all()) {
      if (kind === 'icon') {
        const box = await item.boundingBox()
        assert.equal(box.width, box.height)
        assert.ok(await item.and(page.getByRole('button', { name: /Continua/ })).isVisible())
      }
    }
  }
  const samples = reference.locator('.loading-variants [aria-busy="true"]')
  assert.equal(await samples.count(), 4)
  assert.equal(await samples.locator('svg.button-shaker').count(), 4)
  for (const group of [loading, iconOnly]) {
    for (const size of ['small', 'medium', 'large']) {
      const button = group.locator('[data-size=' + size + ']')
      await button.scrollIntoViewIfNeeded()
      const before = await group.locator('output').innerText()
      const bounds = await button.boundingBox()
      if (group === iconOnly) {
        assert.equal(bounds.width, bounds.height)
        assert.equal(await button.innerText(), '')
        assert.ok(await button.locator('.lucide-arrow-right').isVisible())
      }
      await button.click()
      assert.deepEqual(await button.boundingBox(), bounds)
      const shaker = button.locator('svg.button-shaker')
      assert.ok(await shaker.isVisible())
      if (group === iconOnly) {
        assert.equal(await button.locator('.button-label').count(), 0)
        assert.ok(await button.locator('.button-content').evaluate(el => getComputedStyle(el).opacity === '0'))
      }
      assert.equal(await shaker.getAttribute('aria-hidden'), 'true')
      assert.ok(await button.and(reference.getByRole('button', { name: 'Continua', exact: true })).isVisible())
      assert.equal(await button.getAttribute('aria-busy'), 'true')
      assert.equal(await button.getAttribute('aria-disabled'), 'true')
      await button.focus()
      await reference.keyboard.press('Enter')
      await button.evaluate(el => el.click())
      assert.equal(await group.locator('output').innerText(), before)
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
      await reference.emulateMedia({ reducedMotion: 'reduce' })
      assert.ok(await shaker.isVisible())
      assert.equal(await reference.locator('svg.button-shaker').evaluateAll(nodes =>
        nodes.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
      assert.ok(await button.evaluate(el => el === document.activeElement))
      await reference.emulateMedia({ reducedMotion: 'no-preference' })
      assert.ok(await shaker.evaluate(svg => svg.getAnimations().some(a => a.playState === 'running')))
      await shaker.waitFor({ state: 'detached', timeout: 3500 })
      assert.equal(await button.locator('svg.button-shaker').count(), 0)
      assert.ok(await button.isEnabled())
      assert.notEqual(await group.locator('output').innerText(), before)
      if (group === iconOnly) {
        assert.deepEqual(await button.boundingBox(), bounds)
        assert.ok(await button.locator('.lucide-arrow-right').isVisible())
      }
    }
  }
  await reference.close()
  console.log('Shaker, tre taglie, quattro varianti, blocco e movimento ridotto OK', url)
} finally {
  await browser.close()
  await server?.close()
}
