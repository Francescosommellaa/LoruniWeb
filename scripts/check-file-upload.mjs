import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4296, strictPort: true }, logLevel: 'error',
})

async function check(width, height, surface) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.setDefaultTimeout(4000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto('http://127.0.0.1:4296/#componenti/file-upload')
  await page.getByRole('heading', { name: 'File Upload', exact: true }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  page.on('request', r => errors.push(r.method() + ' ' + r.resourceType()))
  const demo = page.getByRole('region', { name: 'Fondo ' + surface })
  const control = mode => demo.locator('[data-upload="' + mode + '"]').first()
  const button = name => demo.getByRole('button', { name, exact: true })
  const click = el => touch ? el.tap() : el.click()
  const field = control('superficie')
  const picker = field.locator('input[type=file]')
  const trigger = field.locator('.upload-trigger')
  const grid = control('raccolta')
  assert.ok(await demo.getByText(/Simulazione/).first().isVisible())
  assert.ok(await demo.locator('.upload-trigger:disabled').first().isVisible())
  assert.ok(await demo.locator('.upload-trigger[aria-invalid=true]').first().isVisible())
  assert.equal(await picker.getAttribute('name'), null)
  assert.doesNotMatch(await picker.getAttribute('accept'), /pdf|\*/)
  await page.keyboard.press('Tab')
  await trigger.focus()
  assert.ok(await trigger.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineWidth === '2px'))
  const chooser = page.waitForEvent('filechooser')
  await trigger.press('Enter')
  const fake = { name: 'Foto.png', mimeType: 'image/png', buffer: Buffer.from('<html>') }
  await (await chooser).setFiles(fake)
  await field.getByText(/Firma non valida/).waitFor()
  assert.equal(await field.locator('li').count(), 0)
  const file = { ...fake, buffer: Buffer.from('89504e470d0a1a0a', 'hex') }
  await picker.setInputFiles([file, { ...file, name: 'Alba.png' }])
  await field.getByText(/Limite raggiunto/).first().waitFor()
  assert.equal(await field.locator('li').count(), 2)
  assert.equal(await field.getByText(/Selezionato/).count(), 2)
  assert.equal(await field.locator('[role=img], img, progress').count(), 0)
  assert.equal(await trigger.getAttribute('aria-disabled'), 'true')
  await click(button('Rimuovi Foto.png'))
  assert.ok(await trigger.isEnabled())
  assert.deepEqual(await demo.locator('form').first().evaluate(f => [...new FormData(f)]), [])
  await click(button('Ripristina'))
  assert.equal(await field.locator('li').count(), 0)

  const zone = control('deposito').locator('.upload-trigger')
  const dataTransfer = await page.evaluateHandle(() => {
    const data = new DataTransfer()
    data.items.add(new File([new Uint8Array([255,216,255,224])], 'Sera.jpg', { type: 'image/jpeg' }))
    return data
  })
  await zone.dispatchEvent('dragover', { dataTransfer })
  assert.ok(await zone.getByText(/Rilascia/).isVisible())
  await zone.dispatchEvent('dragleave', { dataTransfer })
  assert.equal(await zone.getByText(/Rilascia/).count(), 0)
  await zone.dispatchEvent('drop', { dataTransfer })
  await control('deposito').getByText('Sera.jpg').waitFor()
  await click(button('Rimuovi Sera.jpg'))
  await dataTransfer.dispose()

  assert.equal(await grid.getByRole('img').count(), 2)
  const sample = grid.locator('li').filter({ hasText: 'Aurora.png' })
  await click(button('Avvia Aurora.png'))
  assert.match(await sample.innerText(), /Caricamento/)
  assert.equal(await sample.locator('progress[value]').count(), 0)
  await click(button('Concludi trasferimento Aurora.png'))
  assert.match(await sample.innerText(), /Verifica/)
  assert.equal(await sample.getByRole('img').count(), 0)
  await click(button('Verifica Aurora.png'))
  assert.match(await sample.innerText(), /Approvato/)
  assert.ok(await sample.getByRole('img').isVisible())
  await click(button('Riprova Alba.webp'))
  await click(button('Annulla Alba.webp'))
  assert.match(await grid.innerText(), /Annullato/)
  assert.equal(await button('Riprova Alba.webp').count(), 0)
  assert.match(await demo.innerText(), /Rifiutato/)
  await grid.locator('input[type=file]').setInputFiles(file)
  const local = grid.locator('li').filter({ hasText: 'Foto.png' })
  await local.waitFor()
  assert.equal(await local.getByRole('img').count(), 0)
  assert.equal(await local.getByRole('button').count(), 1)
  assert.ok(await demo.evaluate(el => el.scrollWidth <= el.clientWidth &&
    document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log('PASS', width, height, surface)
}

try {
  for (const [width, height] of [[1440,940], [390,844], [320,740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(width, height, surface)
  }
} finally {
  await browser.close()
  await server.close()
}
