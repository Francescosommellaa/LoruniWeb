// Run after pnpm studio:deploy, with the path to the local Playwright installation.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4283, strictPort: true }, logLevel: 'error',
})

function appearance(el) {
  const style = getComputedStyle(el)
  return [el.dataset.variant, el.dataset.size, style.borderRadius, style.paddingInlineStart,
    style.paddingInlineEnd, style.fontSize, style.fontWeight, style.color, style.backgroundColor,
    style.outlineWidth, style.outlineOffset, style.outlineColor]
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
    await page.goto('http://127.0.0.1:4283/#componenti/navigation-link/icone')
    const back = page.locator('.navigation-arrows [aria-label=Prefisso] a[data-size=medium]')
    await back.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const rest = await back.evaluate(appearance)
    assert.equal(rest[0], 'ghost')
    let hover
    if (width === 1440) {
      await back.hover()
      await page.waitForTimeout(720)
      hover = await back.evaluate(appearance)
      assert.notEqual(hover[8], rest[8])
      await page.mouse.move(0, 0)
    }
    await page.goto('http://127.0.0.1:4283/#componenti/breadcrumbs')
    await page.locator('.breadcrumbs-guide').waitFor()
    assert.equal(await page.locator('.components-link').count(), 0)
    const prev = page.locator('.component-pages a[rel=prev]')
    const next = page.locator('.component-pages a[rel=next]')
    for (const [link, label] of [[prev, 'Precedente'], [next, 'Successivo']]) {
      assert.deepEqual(await link.evaluate(appearance), rest, label + ' come NavigationLink Ghost')
      assert.equal(await link.locator('.button-wave canvas').count(), 1)
      assert.equal(await link.evaluate(el => {
        const caption = document.getElementById(el.getAttribute('aria-describedby'))
        const rect = caption.getBoundingClientRect()
        const text = el.querySelector('.button-content').getBoundingClientRect()
        return rect.bottom <= text.top && rect.width > 0 && rect.height > 0 && caption.innerText
      }), label)
    }
    if (width === 1440) {
      for (const [link, direction] of [[prev, -1], [next, 1]]) {
        await link.scrollIntoViewIfNeeded()
        const arrow = link.locator('svg')
        const text = link.locator('.button-content span:not(.button-glyph)')
        const start = await arrow.boundingBox()
        const bounds = await text.boundingBox()
        await link.hover()
        await page.waitForFunction(() => {
          const canvas = document.querySelector('.component-pages a:hover canvas')
          return canvas && parseFloat(getComputedStyle(canvas).opacity) > 0
        }, null, { timeout: 2000 })
        await page.mouse.move(0, 0)
        await link.hover()
        await page.waitForTimeout(720)
        assert.deepEqual(await link.evaluate(appearance), hover)
        assert.equal((await arrow.boundingBox()).x - start.x, 4 * direction)
        assert.deepEqual(await text.boundingBox(), bounds)
        await page.mouse.move(0, 0)
        await page.waitForTimeout(420)
        assert.deepEqual(await arrow.boundingBox(), start)
        assert.deepEqual(await link.evaluate(appearance), rest)
      }
      await prev.hover()
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.equal(await prev.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    }
    await page.close()
    console.log(width, 'Precedente e Successivo come NavigationLink Ghost OK')
  }
} finally {
  await browser.close()
  await studio.close()
}
