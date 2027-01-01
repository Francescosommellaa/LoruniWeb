import assert from 'node:assert/strict'

// Both palettes have a channel that darkens by more than 30 levels.
// Read the unscaled red of Earth and the unscaled blue of Neutral → Vermilion.
const palettes = {
  primary: { channel: 0, rest: [179, 68, 31], hover: [127, 67, 32] },
  secondary: { channel: 2, rest: [237, 237, 237], hover: [246, 214, 206] },
}

export async function checkWideButtons(browser, url, settle, check) {
  let bounds
  for (const [variant, palette] of Object.entries(palettes)) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
    try {
      await page.goto(url)
      const button = page.locator('.button-wide button:first-child')
      assert.equal(await button.getAttribute('data-variant'), 'secondary')
      // As in check-button-hover, only Primary needs the historical variant.
      // Keep the actual Secondary demo, canvas, handlers and dimensions.
      await button.evaluate(async (el, name) => {
        if (name === 'primary') el.dataset.variant = name
        await document.fonts.ready
        const entry = el.closest('article').getAnimations().filter(a => a.animationName === 'enter')
        await Promise.all(entry.map(a => a.finished))
        el.scrollIntoView({ block: 'center', behavior: 'instant' })
      }, variant)
      await page.waitForTimeout(settle)
      assert.equal(await button.getAttribute('data-variant'), variant)
      const box = await button.boundingBox()
      assert.ok(box && box.width > 0 && box.height > 0)
      bounds ??= box
      assert.deepEqual(box, bounds, 'stesso ingombro della demo larga')
      await check(page, button, palette)
      console.log(variant, '·', box.width, 'px')
    } finally {
      await page.close()
    }
  }
}
