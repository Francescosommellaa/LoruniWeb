import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4696, strictPort: true }, logLevel: 'error',
})
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })

async function checkTrack(area, horizontal, theme) {
  await page.mouse.move(1, 1)
  await area.evaluate(n => {
    n.scrollIntoView({ block: 'center', behavior: 'instant' })
    n.scrollTo((n.scrollWidth - n.clientWidth) / 2, (n.scrollHeight - n.clientHeight) / 2)
  })
  await page.waitForTimeout(300)
  const measure = () => area.evaluate((n, horizontal) => {
    const rect = n.getBoundingClientRect()
    const item = n.firstElementChild.getBoundingClientRect()
    return {
      gutter: horizontal ? n.offsetHeight - n.clientHeight : n.offsetWidth - n.clientWidth,
      layout: [rect.width, rect.height, item.width, item.height, item.left - rect.left + n.scrollLeft,
        item.top - rect.top + n.scrollTop],
    }
  }, horizontal)
  const rest = await measure()
  const box = await area.boundingBox()
  const x = box.x + (horizontal ? box.width / 2 : box.width - 2)
  const y = box.y + (horizontal ? box.height - 2 : box.height / 2)
  for (const width of [3, 6]) {
    if (width === 6) {
      await page.mouse.move(x, y)
      await page.waitForTimeout(300)
    }
    const current = await measure()
    assert.equal(current.gutter, width, 'presa di Brace')
    assert.deepEqual(current.layout, rest.layout, 'nessuno spostamento del contenuto')
    const bytes = [...await area.screenshot()]
    const colors = await page.evaluate(async ({ bytes, horizontal }) => {
      const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const canvas = new OffscreenCanvas(img.width, img.height)
      const context = canvas.getContext('2d')
      context.drawImage(img, 0, 0)
      const colors = new Set()
      const length = horizontal ? img.width : img.height
      for (let i = 12; i < length - 12; i++) {
        const pixel = context.getImageData(horizontal ? i : img.width - 2, horizontal ? img.height - 2 : i, 1, 1)
        colors.add(pixel.data.slice(0, 3).join())
      }
      return [...colors]
    }, { bytes, horizontal })
    for (const color of ['231,69,29', ...(theme === 'light' ? ['244,192,179', '229,229,229'] : ['118,47,31', '69,69,72'])]) {
      assert.ok(colors.includes(color), 'colore visibile di Brace ' + color + ' in ' + colors.slice(0, 10))
    }
  }
  const position = () => area.evaluate((n, h) => h ? n.scrollLeft : n.scrollTop, horizontal)
  const start = await position()
  await page.mouse.down()
  await page.mouse.move(x + (horizontal ? 24 : 0), y + (horizontal ? 0 : 24), { steps: 6 })
  await page.mouse.up()
  assert.ok(await position() > start, 'trascinamento lungo la traccia')
}

try {
  await page.goto((process.argv[3] || 'http://127.0.0.1:4696/') + '#componenti/scroller')
  const areas = page.locator('.loruni-scroller [role=region]')
  await areas.first().waitFor()
  assert.equal(await areas.count(), 5)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    for (const [i, axes] of ['y', 'x', 'xy', 'y', 'x'].entries()) {
      for (const axis of axes) await checkTrack(areas.nth(i), axis === 'x', theme)
      console.log(theme, i + 1, axes, 'Brace visibile, espansione e trascinamento OK')
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.ok(await areas.evaluateAll(ns => ns.every(n => getComputedStyle(n).transitionDuration === '0s')))
  await page.emulateMedia({ forcedColors: 'active' })
  assert.ok(await areas.evaluateAll(ns => ns.every(n => getComputedStyle(n).scrollbarColor === 'auto' &&
    getComputedStyle(n).scrollbarWidth === 'auto')))
} finally {
  await browser.close()
  await server?.close()
}
