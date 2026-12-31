import { buttonReference } from './button-reference.mjs'
// The wave must paint the transparent border too, even mid-gesture.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4227, strictPort: true }, logLevel: 'error',
})
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
const example = variant => page.locator('.button-types [data-size=medium][data-variant=' + variant + ']')
const inspect = el => {
  const box = el.getBoundingClientRect()
  const wave = el.querySelector('.button-wave')
  const rect = wave.getBoundingClientRect()
  const style = getComputedStyle(el)
  return {
    edges: [rect.left - box.left, rect.top - box.top, box.right - rect.right, box.bottom - rect.bottom],
    radius: style.borderRadius, clip: getComputedStyle(wave).borderRadius,
    outline: style.outlineStyle, border: style.borderColor,
  }
}
try {
  await page.goto((process.argv[3] || 'http://127.0.0.1:4227/') + '#componenti/button')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  const reference = await buttonReference(page)
  for (const variant of ['primary', 'secondary']) {
    const button = example(variant)
    await button.scrollIntoViewIfNeeded()
    await page.waitForTimeout(450)
    const rest = await button.boundingBox()
    await button.hover()
    for (const phase of ['hover', 'active']) {
      if (phase === 'active') await page.mouse.down()
      await page.waitForTimeout(180)
      assert.deepEqual(await button.boundingBox(), rest)
      const sample = reference.locator('section [data-variant="' + variant + '"][data-sample="' + phase + '"]')
      for (const control of [button, sample]) {
        const visual = await control.evaluate(inspect)
        assert.deepEqual(visual.edges, [0, 0, 0, 0], variant + ' ' + phase)
        assert.equal(visual.radius, visual.clip)
        assert.equal(visual.border, 'rgba(0, 0, 0, 0)')
        assert.equal(visual.outline, 'none')
      }
    }
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await page.waitForTimeout(800)
    console.log(variant, 'onda a filo sui quattro lati, nessun contorno e posizione fissa')
  }
  const button = example('outline')
  await button.hover()
  assert.notEqual((await button.evaluate(inspect)).border, 'rgba(0, 0, 0, 0)')
} finally {
  await browser.close()
  await studio?.close()
}
