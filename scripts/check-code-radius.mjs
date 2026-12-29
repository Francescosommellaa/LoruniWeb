import { codeToggle, expectCode } from './studio-code-panel.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4432, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []

async function check(width) {
  const page = await browser.newPage({ viewport: { width, height: 960 }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  await page.goto((process.argv[3] || 'http://127.0.0.1:4432/') + '#componenti/button')
  const frame = page.locator('.component-example').filter({ has: page.getByRole('heading', { name: 'Dimensioni', exact: true }) }).locator('.example-frame')
  const toggle = codeToggle(frame)
  await frame.evaluate(el => Promise.all([document.fonts.ready, ...el.closest('article').getAnimations().map(a => a.finished)]))
  async function inspect(state, theme) {
    const radius = await frame.evaluate(el => {
      const outer = getComputedStyle(el)
      const panel = el.querySelector(':scope > .loruni-collapse:last-child')
      const inner = getComputedStyle(panel)
      const code = getComputedStyle(panel.querySelector('.studio-code'))
      return [parseFloat(outer.borderBottomLeftRadius) - parseFloat(outer.borderBottomWidth),
        parseFloat(inner.borderBottomLeftRadius), parseFloat(inner.borderBottomRightRadius),
        parseFloat(code.borderBottomLeftRadius), parseFloat(code.borderBottomRightRadius)]
    })
    const b = await frame.boundingBox()
    const clip = { x: Math.round(b.x) - 6, y: Math.round(b.y + b.height) - 28, width: Math.round(b.width) + 12, height: 32 }
    const png = await page.screenshot({ clip })
    const clean = await page.evaluate(async bytes => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')
      context.drawImage(image, 0, 0)
      const pixel = x => context.getImageData(x, 25, 1, 1).data.join(',')
      return pixel(8) === pixel(1) && pixel(image.width - 9) === pixel(image.width - 2)
    }, Array.from(png))
    const [expected, left, right, codeLeft, codeRight] = radius
    assert.deepEqual([expected, codeLeft, codeRight], [15, 8, 8])
    if (!clean || expected <= 0 || left !== expected || right !== expected) {
      failures.push({ width, theme, state, expected, left, right, clean })
    }
  }

  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await frame.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.mouse.move(0, 0)
    await inspect('closed', theme)
    if (width === 1440) {
      await toggle.hover()
      assert.ok(await toggle.evaluate(el => el.matches(':hover')))
      await inspect('hover', theme)
      await page.mouse.down()
      assert.ok(await toggle.evaluate(el => el.matches(':active')))
      await inspect('pressed', theme)
      await page.mouse.up()
    } else await toggle.tap()
    await frame.locator('pre').waitFor()
    await expectCode(toggle, true)
    await frame.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await inspect('open', theme)
    await toggle.press('Space')
    await expectCode(toggle, false)
    assert.ok(await frame.locator('pre').isHidden())
    assert.ok(await toggle.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
    assert.deepEqual(await toggle.evaluate(el => {
      const style = getComputedStyle(el)
      return [style.outlineWidth, style.outlineOffset]
    }), ['2px', '2px'])
    // Keep the keyboard ring out of the next theme's background sample.
    await toggle.blur()
  }
  await page.close()
}

try {
  for (const width of [1440, 390, 320]) await check(width)
  assert.deepEqual(failures, [])
  console.log('PASS · entrambi gli angoli, pixel esterni, hover, pressione e focus · 1440, 390, 320 · chiaro e scuro')
} finally {
  await browser.close()
  await server?.close()
}
