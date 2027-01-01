import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4191, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4191/') + '#componenti/'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const pointer = (x, y) => page.evaluate(([x, y]) =>
    getComputedStyle(document.elementFromPoint(x, y)).cursor, [x, y])
  const signs = () => page.locator('.slider-thumb').evaluateAll(nodes =>
    nodes.filter(el => getComputedStyle(el, '::after').content !== 'none').length)
  for (const route of ['slider', 'range-slider']) {
    await page.goto(url + route)
    const pair = route === 'range-slider'
    const axis = page.locator('.slider-sizes .slider-axis').nth(1)
    const fields = axis.locator('input')
    const thumbs = axis.locator('.slider-thumb')
    await axis.waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      await axis.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const rail = await axis.locator('.slider-track').boundingBox()
      const y = Math.round(rail.y + rail.height / 2)
      const x = n => Math.round(rail.x + rail.height / 2 + n / 100 * (rail.width - rail.height))
      const read = () => fields.evaluateAll(nodes => nodes.map(n => n.valueAsNumber))
      for (const index of pair ? [0, 1] : [0]) {
        const before = await read()
        const start = x(before[index])
        await page.mouse.move(start, y)
        assert.match(await pointer(start, y), /cursor-drag-/)
        await page.mouse.down()
        assert.equal(await pointer(start, y), 'none', 'La presa sostituisce il puntatore durante la pressione')
        for (const [percent, dy] of (index ? [[88, -70], [60, 85]] : [[45, 70], [15, -85]])) {
          await page.mouse.move(x(percent), y + dy, { steps: 9 })
          assert.equal(await pointer(x(percent), y + dy), 'none', 'Nessun secondo puntatore fuori traccia')
          assert.equal(await signs(), 1)
          const now = await read()
          assert.ok(Math.abs(now[index] - percent) <= 1, now.join(','))
          if (pair) assert.equal(now[1 - index], before[1 - index])
          const disk = await thumbs.nth(index).boundingBox()
          const cx = Math.round(disk.x + disk.width / 2), cy = Math.round(disk.y + disk.height / 2)
          assert.ok(Math.abs(cx - x(now[index])) <= 1 && Math.abs(cy - y) <= 1)
          // The native pointer is absent from screenshots. The grip itself must be painted on the disk.
          const shot = await page.screenshot({ clip: { x: cx - 4, y: cy - 4, width: 9, height: 9 } })
          const contrast = await page.evaluate(async data => {
            const image = await createImageBitmap(new Blob([new Uint8Array(data)]))
            const ctx = new OffscreenCanvas(9, 9).getContext('2d')
            ctx.drawImage(image, 0, 0)
            const center = ctx.getImageData(4, 4, 1, 1).data[0]
            const ring = Array.from({ length: 4 }, (_, i) => ctx.getImageData(i, 4, 1, 1).data[0])
            return Math.max(...ring.map(value => Math.abs(center - value)))
          }, Array.from(shot))
          assert.ok(contrast > 100, 'Segno visibile al centro della pallina ' + contrast)
        }
        await page.mouse.up()
        assert.notEqual(await pointer(x(index ? 60 : 15), y + (index ? 85 : -85)), 'none')
        assert.equal(await signs(), 0)
      }
      for (const mode of ['cancel', 'blur', 'reduce', 'forced']) {
        const start = x((await read())[0])
        await page.mouse.move(start, y)
        await page.mouse.down()
        assert.equal(await signs(), 1)
        if (mode === 'cancel') await axis.locator(pair ? '.range-hit' : 'input').dispatchEvent('pointercancel',
          { pointerType: 'mouse', pointerId: 1, isPrimary: true })
        if (mode === 'blur') await page.evaluate(() => window.dispatchEvent(new Event('blur')))
        if (mode === 'reduce') await page.emulateMedia({ reducedMotion: 'reduce' })
        if (mode === 'forced') await page.emulateMedia({ forcedColors: 'active' })
        await page.waitForTimeout(100)
        assert.equal(await signs(), 0, mode)
        assert.notEqual(await pointer(start, y), 'none', mode)
        await page.mouse.up()
        await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' })
        await page.waitForFunction(() => !!document.querySelector('[data-cursor]'))
      }
      console.log(route, theme, 'presa, inversione, uscita verticale e interruzioni OK')
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
