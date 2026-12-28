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
      assert.equal(await tile.getAttribute('aria-disabled'), 'true')
    }

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.locator('[data-preview][aria-disabled="false"]').first().waitFor()
    for (const kind of Object.keys(signs)) {
      const tile = page.locator(`[data-preview="${kind}"]`)
      await tile.hover()
      const failures = await tile.evaluate(el => {
        const scene = el.querySelector('.preview-scene')
        const point = scene.querySelector('.preview-point')
        const thumb = scene.querySelector('.preview-slider')
        const animations = scene.getAnimations({ subtree: true })
        if (!animations.length) return ['nessun movimento']
        const errors = []
        for (let step = 0; step <= 20; step++) {
          for (const animation of animations) {
            animation.pause()
            animation.currentTime = animation.effect.getTiming().duration * step / 20
          }
          const box = scene.getBoundingClientRect()
          const p = point.getBoundingClientRect()
          if (p.left < box.left || p.right > box.right || p.top < box.top || p.bottom > box.bottom) {
            errors.push('cursore tagliato al ' + step * 5 + '%')
          }
          if (thumb) {
            const t = thumb.getBoundingClientRect()
            if (Math.abs(t.right - (p.left + p.width / 2)) > 1) errors.push('fuori asse al ' + step * 5 + '%')
          }
        }
        return errors
      })
      assert.deepEqual(failures, [], kind + ' a ' + width)
    }
    await page.emulateMedia({ forcedColors: 'active' })
    await page.locator('[data-playing]').waitFor({ state: 'detached', timeout: 500 })
    const rest = page.locator('[data-preview="rest"]')
    await rest.scrollIntoViewIfNeeded()
    assert.equal(await rest.getAttribute('aria-disabled'), 'true')
    // A real pointer can still reach an aria-disabled element.
    const box = await rest.boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    assert.equal(await page.locator('[data-playing]').count(), 0)
    await page.close()
  }
  console.log('Fotogrammi PASS, didascalie, inquadratura, trascinamento e colori forzati')
} finally {
  await browser.close()
  await server.close()
}
