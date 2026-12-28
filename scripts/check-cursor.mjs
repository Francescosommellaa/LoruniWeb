// Chrome with an existing Playwright installation, after pnpm studio:deploy.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4197, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4197/'

// CSS cursors aren't DOM overlays and aren't present in page screenshots.
// Check the browser's hotspot and inspect the actual decoded artwork at that point.
async function checkCursor(target, state, fallback) {
  const css = await target.evaluate(el => getComputedStyle(el).cursor)
  const match = /^url\("([^"]+\/cursor-(rest|hover|press)-[\w-]+\.svg)"\) 16 16, (auto|pointer)$/.exec(css)
  assert.equal(match?.[2], state, css)
  assert.equal(match[3], fallback)
  const { size, center, ring } = await target.evaluate(async (_, src) => {
    const image = new Image()
    image.src = src
    await image.decode()
    const ctx = new OffscreenCanvas(32, 32).getContext('2d')
    ctx.drawImage(image, 0, 0)
    const alpha = x => ctx.getImageData(x, 16, 1, 1).data[3]
    return { size: [image.naturalWidth, image.naturalHeight], center: alpha(16),
      ring: Array.from({ length: 16 }, (_, x) => alpha(x)).findIndex(a => a > 80) }
  }, match[1])
  assert.deepEqual(size, [32, 32])
  assert.ok(center > 240 && ring >= 0)
  return ring
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'no-preference' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
    await page.goto(url + '#componenti')
    const entry = page.locator('a[href="#componenti/cursor"]')
    assert.ok(await entry.isVisible(), 'Cursor raggiungibile da Componenti')
    await entry.click()
    const stage = page.locator('.smoke-stage')
    const next = stage.getByRole('button', { name: 'Cambia scena' })
    const smoke = stage.locator('.smoke-field')
    const cursor = stage.locator('.smoke-cursor')
    const native = () => stage.evaluate(el => getComputedStyle(el).cursor === 'auto')
    const original = page.getByRole('button', { name: 'Originale' })
    await next.waitFor()
    assert.equal(await cursor.count(), 0, 'Nessun puntatore disegnato per frame')
    if (!touch) await checkCursor(stage, 'rest', 'auto')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(380)
    assert.equal(await page.locator('input[type=range]').count(), 4)
    for (const name of ['Tramonto', 'Eclissi', 'Chiaro', 'Scuro']) {
      assert.ok(await stage.getByText(name, { exact: true }).isVisible(), name)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (touch) await next.tap()
      else await next.click()
    }
    await next.focus()
    await page.keyboard.press('Space')
    assert.ok(await stage.getByText('Eclissi', { exact: true }).isVisible())
    assert.ok(await next.evaluate(el => el === document.activeElement && el.matches(':focus-visible')))
    if (touch) {
      assert.ok(await native() && !await smoke.count() && !await cursor.count())
      assert.ok(await original.isDisabled())
    } else {
      await page.mouse.move(0, 0)
      await page.waitForTimeout(1250)
      const box = await stage.boundingBox()
      const x = Math.round(box.x + box.width * .61)
      const y = Math.round(box.y + box.height * .45)
      const snapshot = () => page.screenshot({ clip: { x: x - 80, y: y - 70, width: 160, height: 140 } })
      const rest = await snapshot()
      const move = async () => {
        await page.mouse.move(x - 145, y + 34)
        await page.mouse.move(x, y, { steps: 6 })
      }
      await page.getByLabel('Cursore', { exact: true }).uncheck()
      assert.ok(await page.getByRole('heading', { name: 'Vortice' }).isVisible())
      assert.equal(await page.getByRole('radio').count(), 0)
      await move()
      assert.ok(await native())
      const frame = await snapshot()
      assert.ok(!frame.equals(rest), 'Vortice visibile anche con cursore di sistema')
      await page.mouse.move(x - 70, y - 12, { steps: 4 })
      const reverse = await snapshot()
      assert.ok(!reverse.equals(rest) && !reverse.equals(frame), 'Vortice segue il cambio di direzione')
      await page.waitForTimeout(1250)
      assert.ok((await snapshot()).equals(rest), 'Dissolvenza completa')
      for (const input of await page.locator('input[type=range]').all()) {
        const value = await input.inputValue()
        await input.press('ArrowRight')
        assert.notEqual(await input.inputValue(), value)
      }
      await page.getByLabel('Cursore', { exact: true }).check()
      await move()
      const ring = await checkCursor(stage, 'rest', 'auto')
      await next.hover()
      assert.ok(await checkCursor(next, 'hover', 'pointer') < ring)
      await page.mouse.down()
      assert.ok(await checkCursor(next, 'press', 'pointer') > ring)
      await page.mouse.move(0, 0)
      await page.mouse.up()
      assert.ok(await stage.getByText('Eclissi', { exact: true }).isVisible())
      assert.equal(await page.evaluate(() => getComputedStyle(document.elementFromPoint(0, 0)).cursor), 'auto')
      assert.ok(!await cursor.isVisible())
      await original.click()
      await move()
      assert.ok(await native() && (await snapshot()).equals(rest))
      await original.click()
      await move()
      await checkCursor(stage, 'rest', 'auto')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await move()
      assert.ok(await native() && !await smoke.count() && !await cursor.count() && (await snapshot()).equals(rest))
      await next.click()
      assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await move()
      await checkCursor(stage, 'rest', 'auto')
      await page.goBack()
      await entry.waitFor()
      assert.equal(await stage.count(), 0)
    }
    assert.deepEqual(errors, [])
    console.log('Cursor PASS', width, height, touch ? 'touch emulato' : 'mouse e tastiera')
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
