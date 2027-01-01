import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4199/') + '#componenti/cursor'

// Only Eclissi can round the gradient channels differently between paints.
function matchesEclipse(a, b) {
  return a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= (i % 4 === 3 ? 0 : 2))
}
assert.ok(matchesEclipse([10, 10, 10, 255], [8, 12, 10, 255]))
assert.ok(!matchesEclipse([10, 10, 10, 255], [10, 10, 13, 255]))
assert.ok(!matchesEclipse([10, 10, 10, 255], [10, 10, 10, 254]))

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
  await page.goto(url)
  const stage = page.locator('.smoke-stage')
  const next = stage.getByRole('button', { name: 'Cambia scena' })
  await next.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  assert.equal(await page.locator('.smoke-settings, .gesture-samples').count(), 0)
  await next.click()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(1100)
  // Playwright may have aligned the scene button with the top of the viewport.
  await stage.scrollIntoViewIfNeeded()
  const box = await stage.boundingBox()
  const x = Math.round(box.x + box.width * 400 / 784), y = Math.round(box.y + box.height * 180 / 448)
  const lens = page.locator('.cursor-lens')
  const snapshot = () => page.screenshot({ clip: { x: x - 24, y: y - 24, width: 48, height: 48 } })
  const before = await snapshot()
  await page.mouse.move(x, y)
  await page.waitForTimeout(250)
  const after = await snapshot()
  assert.equal(await stage.getAttribute('data-scene'), 'Eclissi')
  const [base, active] = await page.evaluate(async list => Promise.all(list.map(async bytes => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    return Array.from(ctx.getImageData(0, 0, bitmap.width, bitmap.height).data)
  })), [Array.from(before), Array.from(after)])
  assert.ok(matchesEclipse(base, active), 'Rifrazione o variazione oltre il limite su Eclissi')
  assert.equal(await lens.count(), 0)
  assert.equal(await page.locator('.cursor-optics, feDisplacementMap').count(), 0)
  // Browser screenshots omit the native cursor. Inspect the element under the pointer.
  const gesture = () => page.evaluate(() => {
    const target = Array.from(document.querySelectorAll(':hover')).at(-1)
    if (!target) return null
    const style = getComputedStyle(target)
    return [style.getPropertyValue('--gesture').trim(), style.cursor]
  })
  async function checkGesture(kind) {
    const [active, cursor] = await gesture()
    assert.equal(active, kind)
    const asset = kind === 'button' ? 'hover' : kind
    assert.ok(cursor.includes('/cursor-' + asset + '-') && cursor.includes(') 12 12,'), cursor)
  }
  await checkGesture('image')
  await next.hover()
  await checkGesture('next')
  await page.mouse.down()
  await checkGesture('press')
  await page.mouse.move(0, 0)
  await page.mouse.up()
  assert.ok(!await lens.isVisible())
  // Keep the independent gesture probe in the smoke surface too.
  for (const kind of ['rest', 'hover', 'press', 'text', 'image', 'card', 'link', 'drag', 'disabled']) {
    assert.ok(await page.locator(`[data-preview="${kind}"] .preview-scene`).isVisible())
  }
  await page.locator('.smoke-lab').evaluate(host => {
    const row = document.createElement('div')
    row.className = 'gesture-probe'
    const field = document.createElement('input')
    field.type = 'text'
    field.setAttribute('aria-label', 'Campo di testo')
    const card = document.createElement('button')
    card.dataset.card = ''
    card.textContent = 'Scena successiva'
    card.onclick = () => host.querySelector('.scene-buttons button:last-child').click()
    const link = document.createElement('a')
    link.href = '#componenti/button'
    link.textContent = 'Button'
    const slider = document.createElement('input')
    slider.type = 'range'
    row.append(field, card, link, slider)
    host.append(row)
  })
  const field = page.getByRole('textbox', { name: 'Campo di testo' })
  await field.hover()
  await checkGesture('text')
  await field.click()
  await checkGesture('text')
  await page.keyboard.press('Control+a')
  await page.keyboard.type('Vortice')
  assert.equal(await field.inputValue(), 'Vortice')
  assert.ok(!await lens.isVisible())
  const card = page.getByRole('button', { name: /Scena successiva/ })
  await card.hover()
  await checkGesture('next')
  await card.click()
  assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
  await page.getByRole('link', { name: 'Button' }).hover()
  await checkGesture('card')
  await page.getByRole('link', { name: 'Button' }).evaluate(a => { a.href = '#componenti/cursor/gesti' })
  await page.waitForTimeout(200)
  await checkGesture('link')
  await page.locator('input[type=range]').first().hover()
  await checkGesture('drag')
  await page.locator('.gesture-probe').evaluate(row => row.remove())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.ok(!await lens.isVisible(), 'Nessuna lente al cambio di preferenza')
  await page.locator('.smoke-lab[data-cursor]').waitFor({ state: 'detached', timeout: 250 })
  await lens.waitFor({ state: 'detached', timeout: 250 })
  assert.equal(await lens.count(), 0)
  assert.ok(await page.evaluate(() => !localStorage.length && !sessionStorage.length))
  console.log('Cursor PASS, Eclissi invariata, nessuna lente e gesti nativi')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
