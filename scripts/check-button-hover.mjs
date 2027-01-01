// Sample the rendered fill at the same fractions of the real pointer transitions.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4197, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4197/') + '#componenti/button'

function verifyWave(variant, entering, first, middle, last) {
  assert.ok(middle.folds >= 5, 'correnti interne visibili anche in hover')
  if (variant === 'primary') {
    assert.ok(middle.center < middle.edge - 8, 'il centro precede il bordo')
    assert.ok(entering ? first.edge > last.edge + 30 : last.edge > first.edge + 30)
  } else {
    assert.ok(middle.center >= middle.edge + 6, 'Secondary si schiarisce dal centro')
    assert.equal((entering ? last : first).edge, 246)
    assert.ok(Math.abs((entering ? first : last).edge - 237) <= 1, 'Secondary a riposo')
  }
}

// A uniform fade cannot substitute for the advancing front, even with correct endpoints.
for (const [variant, start, end] of [['primary', 179, 127], ['secondary', 237, 246]]) {
  assert.throws(() => verifyWave(variant, true, { edge: start }, { folds: 5, center: end, edge: end }, { edge: end }))
}

async function verifyButton(variant) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const button = page.locator('.button-wide button:first-child')
  assert.equal(await button.getAttribute('data-variant'), 'secondary')
  // Button.tsx forwards variant only as data-variant. Keep the wide demo's real
  // canvas, handlers, contents and geometry for the historical Primary fixture.
  if (variant === 'primary') await button.evaluate(el => { el.dataset.variant = 'primary' })
  // Center the settled article. Its entry transform otherwise changes scrollY
  // by a different fraction of a pixel on each of the two page loads.
  await button.evaluate(async el => {
    await document.fonts.ready
    const entry = el.closest('article').getAnimations().filter(a => a.animationName === 'enter')
    await Promise.all(entry.map(a => a.finished))
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
  await page.waitForTimeout(420)

  const bounds = await button.boundingBox()
  assert.equal(await button.getAttribute('data-variant'), variant)
  const sample = async fraction => {
    await button.evaluate(async (el, pos) => {
      for (const transition of el.getAnimations({ subtree: true })) {
        transition.pause()
        transition.currentTime = Number(transition.effect.getTiming().duration) * pos
      }
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }, fraction)
    const png = await page.screenshot({ clip: await button.boundingBox() })
    return page.evaluate(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
      const { width, height } = bitmap
      const ctx = new OffscreenCanvas(width, height).getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      const { data } = ctx.getImageData(0, 0, width, height)
      const red = (x, y) => data[(Math.floor(y * height) * width + Math.floor(x * width)) * 4]
      // Stay outside the text, icon, border and rounded corners.
      const band = Array.from({ length: 41 }, (_, i) => (i + 30) / 100)
      const folds = band.filter(x => Math.abs(red(x, 0.15) - red(x, 0.85)) >= 6).length
      return { folds, edge: red(0.06, 0.5), center: red(0.38, 0.5) }
    }, Array.from(png))
  }

  for (const entering of [true, false]) {
    if (entering) await button.hover()
    else await page.mouse.move(0, 0)
    const first = await sample(0.1)
    const middle = await sample(0.5)
    const last = await sample(0.9)
    console.log(variant, entering ? 'Ingresso' : 'Uscita', first, middle, last)
    verifyWave(variant, entering, first, middle, last)
    await button.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.finish()))
    await page.waitForTimeout(100)
  }
  await button.hover()
  await page.waitForTimeout(220)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(60)
  await button.hover()
  await page.waitForTimeout(880)
  const settled = await sample(1)
  assert.ok(Math.abs(settled.center - settled.edge) < 3 && settled.folds === 0)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(90)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  const reduced = await sample(1)
  if (variant === 'primary') assert.ok(reduced.edge > settled.edge + 30)
  else {
    assert.equal(settled.edge, 246)
    assert.deepEqual(reduced, { folds: 0, edge: 237, center: 237 })
  }
  await page.close()
  return bounds
}

try {
  const primary = await verifyButton('primary')
  const secondary = await verifyButton('secondary')
  assert.deepEqual(primary, secondary, 'stesso ingombro della demo larga')
  console.log('Primary e Secondary, hover, ritorno, inversione e arresto OK', url)
} finally {
  await browser.close()
  await server?.close()
}
