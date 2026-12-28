import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4199/') + '#componenti/cursor'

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
  assert.ok(!before.equals(after), 'La lente deve piegare le linee anche senza fumo')
  const changes = await page.evaluate(async list => {
    const [base, active] = await Promise.all(list.map(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const ctx = new OffscreenCanvas(48, 48).getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      return ctx.getImageData(0, 0, 48, 48).data
    }))
    let bent = 0, outside = 0
    for (let i = 0; i < base.length; i += 4) {
      const radius = Math.hypot((i / 4) % 48 - 23.5, Math.floor(i / 192) - 23.5)
      const delta = Math.abs(base[i] - active[i])
      if (radius < 10 && delta > 28) bent++
      if (radius > 17 && delta > 2) outside++
    }
    return { bent, outside }
  }, [Array.from(before), Array.from(after)])
  assert.ok(changes.bent > 40 && changes.outside === 0, JSON.stringify(changes))
  const gesture = () => lens.getAttribute('data-gesture')
  assert.equal(await gesture(), 'image')
  assert.ok(await lens.isVisible())
  const bounds = await lens.boundingBox()
  assert.ok(Math.abs(bounds.x + bounds.width / 2 - x) <= 1 && Math.abs(bounds.y + bounds.height / 2 - y) <= 1)
  await next.hover()
  assert.equal(await gesture(), 'button')
  await page.mouse.down()
  assert.equal(await gesture(), 'press')
  await page.mouse.move(0, 0)
  await page.mouse.up()
  assert.ok(!await lens.isVisible())
  // Exercise native controls in the reusable Cursor surface without publishing a second demo.
  for (const kind of ['rest', 'hover', 'press', 'text', 'image', 'card', 'link', 'drag', 'disabled']) {
    assert.ok(await page.locator(`[data-preview="${kind}"] .preview-symbol`).isVisible())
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
  assert.equal(await gesture(), 'text')
  await field.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.type('Vortice')
  assert.equal(await field.inputValue(), 'Vortice')
  assert.ok(!await lens.isVisible())
  const card = page.getByRole('button', { name: /Scena successiva/ })
  await card.hover()
  assert.equal(await gesture(), 'card')
  await card.click()
  assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
  await page.getByRole('link', { name: 'Button' }).hover()
  assert.equal(await gesture(), 'link')
  await page.locator('input[type=range]').first().hover()
  assert.equal(await gesture(), 'drag')
  await page.locator('.gesture-probe').evaluate(row => row.remove())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.ok(!await lens.isVisible(), 'Stop immediato del filtro appena la preferenza cambia')
  await lens.waitFor({ state: 'detached', timeout: 250 })
  assert.equal(await lens.count(), 0)
  assert.ok(await page.evaluate(() => !localStorage.length && !sessionStorage.length))
  console.log('Cursor PASS, rifrazione su Eclissi e gesti', changes)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
