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

// Chrome can round static gradient channels differently across paints.
// Only the two resting Eclissi captures use this bound. Alpha stays exact.
function matchesEclipse(a, b) {
  return a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= (i % 4 === 3 ? 0 : 2))
}
assert.ok(matchesEclipse([10, 10, 10, 255], [8, 12, 10, 255]))
assert.ok(!matchesEclipse([10, 10, 10, 255], [10, 10, 13, 255]))
assert.ok(!matchesEclipse([10, 10, 10, 255], [10, 10, 10, 254]))

// CSS cursors aren't DOM overlays and aren't present in page screenshots.
// Check the browser's hotspot and inspect the actual decoded artwork at that point.
async function checkCursor(target, state, fallback) {
  const { gesture, first, css, elapsed } = await target.evaluate(async el => {
    const style = getComputedStyle(el)
    const gesture = style.getPropertyValue('--gesture').trim()
    const first = style.cursor
    const start = performance.now()
    while (style.cursor.includes('12 12, url(') && performance.now() - start < 200) {
      await new Promise(requestAnimationFrame)
    }
    return { gesture, first, css: style.cursor, elapsed: performance.now() - start }
  })
  assert.equal(gesture, state === 'hover' ? 'button' : state)
  assert.ok(first.endsWith(') 12 12, ' + fallback) && first.includes('/cursor-' + state + '-'), first)
  assert.equal(first.split('url(').length - 1, first.split(') 12 12,').length - 1, first)
  assert.ok(elapsed <= 200, elapsed)
  const match = /^url\("([^"]+\/cursor-(rest|hover|press|next)-[\w-]+\.svg)"\) 12 12, (auto|pointer)$/.exec(css)
  assert.equal(match?.[2], state, css)
  assert.equal(match[3], fallback)
  const { size, center, ring } = await target.evaluate(async (_, src) => {
    const image = new Image()
    image.src = src
    await image.decode()
    const ctx = new OffscreenCanvas(24, 24).getContext('2d')
    ctx.drawImage(image, 0, 0)
    const alpha = x => ctx.getImageData(x, 12, 1, 1).data[3]
    return { size: [image.naturalWidth, image.naturalHeight], center: alpha(12),
      ring: Array.from({ length: 12 }, (_, x) => alpha(x)).findIndex(a => a > 80) }
  }, match[1])
  assert.deepEqual(size, [24, 24])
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
    await next.waitFor()
    assert.equal(await cursor.count(), 0, 'Nessun puntatore disegnato per frame')
    if (!touch) await checkCursor(stage, 'rest', 'auto')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(380)
    assert.equal(await page.locator('.smoke-lab input[type=range], .smoke-settings, .gesture-samples').count(), 0)
    assert.equal(await page.locator('input[type=range]').count(), 1)
    assert.ok(await page.locator('[data-preview="drag"] input[type=range]').isVisible())
    assert.equal(await page.getByRole('button', { name: 'Originale' }).count(), 0)
    assert.deepEqual(await page.locator('[data-preview]').evaluateAll(nodes => nodes.map(n => n.dataset.preview)),
      ['rest', 'hover', 'press', 'text', 'image', 'card', 'link', 'drag', 'disabled', 'loading', 'expand', 'previous',
        'email', 'phone', 'download'])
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
      assert.ok(await native() && !await cursor.count() && !await page.locator('.cursor-lens').count())
      await stage.scrollIntoViewIfNeeded()
      const box = await stage.boundingBox()
      const session = await page.context().newCDPSession(page)
      const finger = (type, fraction) => session.send('Input.dispatchTouchEvent', {
        type, touchPoints: fraction == null ? [] : [{ x: box.x + box.width * fraction, y: box.y + box.height * .52 }],
      })
      const visible = () => smoke.evaluate(canvas => canvas.getContext('2d')
        .getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 8))
      const surface = stage.locator('.scene-image')
      const action = () => surface.evaluate(el => getComputedStyle(el).touchAction)
      assert.equal(await action(), 'pinch-zoom')
      for (const end of ['touchEnd', 'touchCancel']) {
        await finger('touchStart', .15)
        await page.waitForTimeout(80)
        assert.ok(!await visible(), 'Dito fermo')
        for (let i = 1; i <= 8; i++) await finger('touchMove', .15 + i * .08)
        await page.waitForTimeout(60)
        assert.ok(await visible(), 'Scia sotto il dito')
        await finger(end)
        assert.ok(await visible(), 'Dissipazione dopo ' + end)
        await page.waitForTimeout(1250)
        assert.ok(!await visible() && await native())
      }
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await smoke.waitFor({ state: 'detached', timeout: 250 })
      assert.ok(await native() && !await smoke.count() && await action() === 'auto')
      await next.tap()
      assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
      await session.detach()
    } else {
      await page.mouse.move(0, 0)
      await page.waitForTimeout(1250)
      // Playwright may have aligned the scene button with the top of the viewport.
      await stage.scrollIntoViewIfNeeded()
      const box = await stage.boundingBox()
      const x = Math.round(box.x + box.width * .61)
      const y = Math.round(box.y + box.height * .45)
      const snapshot = () => page.screenshot({ clip: { x: x - 80, y: y - 70, width: 160, height: 140 } })
      const rest = await snapshot()
      const restored = async () => {
        assert.equal(await stage.getAttribute('data-scene'), 'Eclissi')
        const [before, after] = await page.evaluate(async list => Promise.all(list.map(async bytes => {
          const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
          const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
          ctx.drawImage(bitmap, 0, 0)
          return Array.from(ctx.getImageData(0, 0, bitmap.width, bitmap.height).data)
        })), [Array.from(rest), Array.from(await snapshot())])
        return matchesEclipse(before, after)
      }
      const move = async (pressed = false) => {
        await page.mouse.move(x - 145, y + 34)
        if (pressed) await page.mouse.down()
        await page.mouse.move(x, y, { steps: 6 })
      }
      assert.equal(await page.locator('header [aria-label="Tema"]').getByRole('radio').count(), 3)
      assert.equal(await page.getByRole('radio').count(), 3)
      assert.equal(await page.locator('main').getByRole('radio').count(), 0)
      await move()
      const hasSmoke = () => smoke.evaluate(canvas => canvas.getContext('2d')
        .getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0))
      assert.ok(!await hasSmoke(), 'Nessun fumo in hover')
      await move(true)
      const frame = await snapshot()
      assert.ok(!frame.equals(rest) && await hasSmoke(), 'Vortice visibile durante il trascinamento')
      await page.mouse.move(x - 70, y - 12, { steps: 4 })
      await page.mouse.up()
      const reverse = await snapshot()
      assert.ok(!reverse.equals(rest) && !reverse.equals(frame), 'Vortice segue il cambio di direzione')
      await page.mouse.move(0, 0)
      await page.waitForTimeout(1250)
      assert.ok(!await hasSmoke() && await restored(), 'Dissolvenza completa')
      await move()
      const ring = await checkCursor(stage, 'rest', 'auto')
      await next.hover()
      assert.ok(await checkCursor(next, 'next', 'pointer') < ring)
      await page.mouse.down()
      assert.ok(await checkCursor(next, 'press', 'pointer') > ring)
      await page.mouse.move(0, 0)
      await page.mouse.up()
      assert.ok(await stage.getByText('Eclissi', { exact: true }).isVisible())
      const corner = page.locator(':hover').last()
      assert.ok(await corner.evaluate(el => el === document.elementFromPoint(0, 0)))
      assert.equal(await checkCursor(corner, 'rest', 'auto'), ring)
      assert.ok(!await cursor.isVisible())
      assert.ok(!await hasSmoke(), 'Nessuna emissione dal pulsante')
      await move()
      await checkCursor(stage, 'rest', 'auto')
      await move(true)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await move()
      await page.mouse.up()
      assert.ok(await native() && !await smoke.count() && !await cursor.count() && await restored())
      assert.equal(await page.locator('.cursor-lens').count(), 0)
      await next.click()
      assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await move()
      await checkCursor(stage, 'rest', 'auto')
      const toggle = page.locator('[data-preview=hover] button')
      await toggle.hover()
      assert.ok(await checkCursor(toggle, 'hover', 'pointer') < ring)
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
