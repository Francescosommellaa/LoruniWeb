import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4197, strictPort: true }, logLevel: 'error',
})
const signs = {
  rest: /puntino/, hover: /allarga/, press: /stringe/, text: /inserimento/,
  image: /angoli/, card: /freccia/, link: /catena/, drag: /frecce/, disabled: /barra/,
}
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 960 }, reducedMotion: 'reduce' })
    await page.goto('http://127.0.0.1:4197/#componenti/cursor')
    await page.locator('.cursor-examples').waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const [kind, sign] of Object.entries(signs)) {
      const tile = page.locator(`[data-preview="${kind}"]`)
      const caption = tile.locator('.preview-caption')
      assert.match(await caption.innerText(), sign, kind)
      assert.ok(await caption.getByText(sign).isVisible(), kind)
      assert.ok(await tile.evaluate(el => el.scrollWidth <= el.clientWidth), kind)
      const scene = tile.locator('.preview-scene')
      assert.ok(await scene.isVisible())
      assert.ok(await scene.evaluate(el => {
        const bounds = el.getBoundingClientRect()
        const control = el.querySelector('button, a, input, [role="img"]') ?? el
        const rect = control.getBoundingClientRect()
        return rect.width >= 32 && rect.height >= 24 && rect.left >= bounds.left - 1 &&
          rect.right <= bounds.right + 1 && rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
      }), kind + ' a ' + width)
    }
    const slider = page.locator('[data-preview="drag"] input')
    assert.ok(await slider.isVisible())
    await slider.focus()
    await page.keyboard.press('Home')
    for (let n = 0; n <= 100; n += 5) {
      if (n) await page.keyboard.press('ArrowRight')
      assert.equal(await slider.inputValue(), String(n))
      assert.equal(await page.locator('[data-preview="drag"] output').innerText(), n + '%')
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.locator('.cursor-previews[data-cursor]').waitFor()
    const field = page.locator('[data-preview="text"] input')
    await field.hover()
    await page.emulateMedia({ forcedColors: 'active' })
    await page.waitForFunction(() => !document.querySelector('[data-cursor]'), null, { timeout: 500 })
    assert.doesNotMatch(await field.evaluate(el => getComputedStyle(el).cursor), /url\(/)
    await field.fill('Tramonto')
    assert.equal(await field.inputValue(), 'Tramonto')
    assert.equal(await page.locator('[data-playing], .preview-point').count(), 0)
    await page.close()
  }
  console.log('Cursor PASS, didascalie, ingombri, 21 posizioni dello slider e colori forzati')
} finally {
  await browser.close()
  await server.close()
}
