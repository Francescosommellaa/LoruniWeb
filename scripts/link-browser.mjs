import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
export const earth = [72, 52, 33]
export const vermilion = [239, 141, 117]

// Incognito does not paint :visited. Chrome creates and removes an empty profile per page.
let context
export async function freshPage(options) {
  await closeProfile()
  context = await chromium.launchPersistentContext('', { channel: 'chrome', ...options })
  return context.pages()[0]
}

export async function closeProfile() {
  await context?.close()
  context = undefined
}

// CSSOM deliberately exposes the unvisited colour. Inspect only this test profile's rendered pixels.
export async function inkPixels(link, rgb) {
  const png = await link.screenshot()
  return link.page().evaluate(async ({ bytes, rgb }) => {
    const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, img.width, img.height)
    let count = 0
    for (let i = 0; i < data.length; i += 4) {
      if (rgb.every((v, j) => Math.abs(data[i + j] - v) <= 3)) count++
    }
    return count
  }, { bytes: [...png], rgb })
}

export async function nativeVisit(link, rgb) {
  const page = link.page()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(500)
  assert.equal(await link.getAttribute('aria-description'), null)
  assert.equal(await page.locator('[data-visited]').count(), 0)
  assert.equal(await page.evaluate(() => history.state?.loruniVisited), undefined)
  assert.ok(await inkPixels(link, rgb) > 0, 'colore nativo su ' + await link.getAttribute('href'))
}
