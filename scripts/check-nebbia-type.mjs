import { setTheme } from './studio-theme.mjs'
// Build the site and Studio first. Pass Playwright and optionally the published Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4234)
const studio = process.argv[3] ? null : await serve('studio', 4235)
const url = (process.argv[3] || 'http://127.0.0.1:4235/') + '#fondamenti/movimento'
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
const errors = []
page.on('pageerror', e => errors.push(e.message))

async function selectText(sample) {
  await sample.evaluate(el => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    const range = document.createRange()
    range.selectNodeContents(el)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
  })
  await page.waitForTimeout(300)
  return page.locator('.nebbia i').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect()))
}

async function original(clip) {
  await page.evaluate(() => getSelection().removeAllRanges())
  await page.locator('.nebbia i').first().waitFor({ state: 'detached' })
  return page.screenshot({ clip })
}

// Subpixel antialiasing can already be red at glyph edges. Compare every
// channel against the same unselected text and measure tint on neutral pixels.
async function colors(shot, baseline) {
  return page.evaluate(async ([selected, original]) => {
    async function pixels(bytes) {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')
      ctx.drawImage(image, 0, 0)
      return ctx.getImageData(0, 0, image.width, image.height).data
    }
    const data = await pixels(selected)
    const base = await pixels(original)
    let peak = 0, delta = 0, bright = 0, dim = 255
    for (let i = 0; i < data.length; i += 4) {
      if (base[i] === base[i + 1]) peak = Math.max(peak, data[i] - data[i + 1])
      for (let c = i; c < i + 3; c++) delta = Math.max(delta, Math.abs(data[c] - base[c]))
      bright = Math.max(bright, data[i])
      dim = Math.min(dim, data[i])
    }
    return { peak, delta, contrast: bright - dim }
  }, [Array.from(shot), Array.from(baseline)])
}

async function checkFront(sample, reverse) {
  const line = await sample.evaluate(el => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    const range = document.createRange()
    range.selectNodeContents(el)
    return range.getClientRects()[0]
  })
  const y = line.top + line.height / 2
  await page.mouse.move(line.left + 115, y)
  await page.mouse.down()
  await page.mouse.move(line.left + (reverse ? 30 : 200), y, { steps: 8 })
  await page.waitForTimeout(100)
  const r = await page.locator('.nebbia i').first().boundingBox()
  const edge = reverse ? r.x : r.x + r.width
  const strip = { x: reverse ? Math.floor(edge) - 8 : Math.ceil(edge) + 2, y: Math.round(y) - 4, width: 6, height: 8 }
  const inside = { ...strip, x: reverse ? Math.ceil(edge) : Math.floor(edge) - 6 }
  const ink = await page.screenshot({ clip: inside })
  const moving = await page.screenshot({ clip: strip })
  await page.mouse.up()
  await page.waitForTimeout(320)
  const settled = await page.screenshot({ clip: strip })
  assert.ok(ink.equals(await page.screenshot({ clip: inside })), 'Il fronte non deve scurire il velo')
  const base = await original(strip)
  const { delta } = await colors(moving, base)
  console.log(reverse ? 'indietro' : 'avanti', delta, (await colors(settled, base)).delta)
  assert.ok(delta > 5 && settled.equals(base), 'Il fronte deve sparire senza alone')
}

try {
  await page.goto('http://127.0.0.1:4234/')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  const title = await selectText(page.locator('h1'))
  console.log('Titolo', title.map(r => [r.top, r.bottom]))
  assert.equal(title.length, 2, 'Una sola fascia anche con la punteggiatura separata')
  assert.ok(title[0].bottom <= title[1].top, 'Le due righe non devono sovrapporsi')
  await page.goto(url)
  await page.waitForTimeout(500)
  const samples = page.locator('.nebbia-study p')
  assert.equal(await samples.count(), 2)
  for (const sample of await samples.all()) {
    await setTheme(page, await sample.evaluate(el => el.previousElementSibling ? 'dark' : 'light'))
    await checkFront(sample, false)
    await checkFront(sample, true)
  }
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 960 })
    for (const size of [18, 14, 24, 32, 40]) {
      await page.getByLabel('Campione tipografico').selectOption({ label:
        (size < 20 ? 'Arimo' : size === 32 ? 'Instrument Serif corsivo' : 'Instrument Serif') + ' · ' + size + ' px' })
      await page.evaluate(() => document.fonts.ready)
      const peaks = []
      for (const sample of await samples.all()) {
        const dark = peaks.length === 1
        await setTheme(page, dark ? 'dark' : 'light')
        const rects = await selectText(sample)
        assert.ok(rects.length >= 2 && rects.every((r, i) => !i || rects[i - 1].bottom <= r.top))
        const type = await sample.evaluate(el => {
          const s = getComputedStyle(el)
          return [s.fontFamily, s.fontSize, s.fontStyle, s.filter, getSelection().toString() === el.textContent, el.scrollWidth <= el.clientWidth]
        })
        assert.ok(type[0].includes(size < 20 ? 'Arimo' : 'Instrument Serif'))
        assert.deepEqual(type.slice(1), [size + 'px', size === 32 ? 'italic' : 'normal', 'none', true, true])
        const clip = {
          x: Math.floor(rects[0].left) - 4, y: Math.floor(rects[0].top) - 4,
          width: Math.ceil(Math.max(...rects.map(r => r.width))) + 8,
          height: Math.ceil(rects.at(-1).bottom - rects[0].top) + 8,
        }
        const { peak, contrast, delta } = await colors(await page.screenshot({ clip }), await original(clip))
        assert.ok(contrast > 160, 'Contrasto del testo')
        // Single pass of multiply (light) or screen (dark), including glyphs.
        assert.ok(delta <= (dark ? 59 : 46), 'Tinta eccessiva sul testo, variazione ' + delta)
        assert.ok(dark ? peak >= 33 && peak <= 47 : peak >= 25 && peak <= 37, 'Tinta singola, picco ' + peak)
        peaks.push(peak)
      }
      console.log(width, size + 'px', peaks)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await studio?.close()
  await site.close()
}
