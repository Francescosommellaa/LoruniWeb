import { fieldGuide, setTheme } from './studio-theme.mjs'
import { paint as colors, ratio } from './disabled-contrast.mjs'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4296, strictPort: true }, logLevel: 'error',
})

const origin = 'http://127.0.0.1:4296'
const assets = new Set()
const marks = new Set()
const number = String.raw`(?:\d+(?:\.\d+)?(?:e-\d+)?)`
const pattern = text => text.split(/(?<= r=")[\d.]+(?=")/).map(RegExp.escape).join(number)
let outline, restFrame
for (const file of readdirSync('dist-studio/assets')) {
  const match = /^cursor-(rest|hover|press|text|image|card|link|drag|disabled)-[\w-]+\.svg$/.exec(file)
  if (!match) continue
  const name = match[1]
  const svg = readFileSync('src/components/cursor/cursor-' + name + '.svg', 'utf8')
  assert.equal(readFileSync('dist-studio/assets/' + file, 'utf8'), svg)
  assets.add(origin + '/assets/' + file)
  const [, head, ring, mark] = svg.match(/^(<svg[^>]*>)\s*((?:<circle[^>]*\/>\s*){2})([\s\S]*)<\/svg>/)
  if (name === 'rest') {
    outline = RegExp.escape(head) + pattern(ring)
    restFrame = head + ring + '<g opacity="1" transform="translate(16 16) scale(1) translate(-16 -16)">' + mark + '</g></svg>'
  }
  marks.add(mark.startsWith('<circle') ? pattern(mark) : RegExp.escape(mark.replaceAll('mark', name)))
}
assert.equal(assets.size, 9)
// cursor-transition.ts varies only radii, opacity and scale. Never trust a blob URL or MIME alone.
const group = '<g opacity="' + number + '" transform="translate\\(16 16\\) scale\\(' + number +
  '\\) translate\\(-16 -16\\)">(?:' + [...marks].join('|') + ')</g>'
const frame = new RegExp('^' + outline + '(?:' + group + '){1,9}</svg>$')

function observeObjectURLs() {
  const create = URL.createObjectURL
  const records = []
  URL.createObjectURL = function (blob) {
    const url = create.call(URL, blob)
    const candidate = blob instanceof Blob && !(blob instanceof File) &&
      blob.type === 'image/svg+xml' && blob.size <= 16384
    records.push({ url, content: candidate ? blob.text() : null })
    return url
  }
  window.readObjectURLs = () => Promise.all(records.map(async ({ url, content }) => [url, await content]))
}

function checkNetwork(requests, records) {
  const allowed = new Set(assets)
  for (const [url, content] of records) {
    assert.ok(url.startsWith('blob:' + origin + '/') && typeof content === 'string' && frame.test(content),
      'URL di oggetto estraneo al Cursor')
    allowed.add(url)
  }
  for (const { method, type, url } of requests) {
    assert.ok(method === 'GET' && type === 'image' && allowed.has(url), 'Richiesta estranea al Cursor')
  }
}

async function negativeCases() {
  const [url] = assets
  const image = { method: 'GET', type: 'image', url }
  checkNetwork([image], [])
  for (const change of [{ method: 'POST' }, { type: 'fetch' }, { url: url + '?file=1' },
    { url: url.replace(origin, 'https://example.invalid') }, { url: origin + '/upload' },
    { url: origin + '/assets/cursor-rest-falso.svg' }, { url: 'blob:' + origin + '/unknown' }]) {
    assert.throws(() => checkNetwork([{ ...image, ...change }], []), /Richiesta estranea/)
  }
  const page = await browser.newPage()
  await page.goto(origin)
  await page.evaluate(observeObjectURLs)
  const records = await page.evaluate(async drawing => {
    const options = { type: 'image/svg+xml' }
    URL.createObjectURL(new File(['<svg/>'], 'foto.svg', options))
    URL.createObjectURL(new Blob(['<svg/>'], options))
    // Even an exact copy of a Cursor frame must fail when it comes from a File.
    URL.createObjectURL(new File([drawing], 'cursor.svg', options))
    URL.createObjectURL(new Blob([drawing], options))
    const result = await window.readObjectURLs()
    for (const [url] of result) URL.revokeObjectURL(url)
    return result
  }, restFrame)
  const valid = records.pop()
  checkNetwork([{ ...image, url: valid[0] }], [valid])
  assert.equal(records.length, 3)
  for (const entry of records) {
    assert.throws(() => checkNetwork([{ ...image, url: entry[0] }], [entry]), /URL di oggetto estraneo/)
  }
  await page.close()
  console.log('PASS · richieste estranee, invii, File e blob non riconosciuti rifiutati')
}

async function check(width, height, surface) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  const requests = []
  await page.addInitScript(observeObjectURLs)
  page.setDefaultTimeout(4000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto('http://127.0.0.1:4296/#componenti/file-upload')
  await page.getByRole('heading', { name: 'File Upload', exact: true }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  await setTheme(page, surface)
  await page.locator('header img').evaluate(el => el.decode())
  page.on('request', r => requests.push({ method: r.method(), type: r.resourceType(), url: r.url() }))
  const demo = fieldGuide(page, surface)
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
  const validation = demo.locator('[aria-labelledby="componenti/file-upload/validazione"]')
  const pdf = validation.locator('[data-upload]')
  const rejected = pdf.locator('li[data-stage="Rifiutato"]')
  const details = rejected.getByText('Campione · 320 kB', { exact: true })
  const reason = rejected.locator('.loruni-error[data-size=small]')
  for (const part of [details, rejected.getByText('Menu.pdf', { exact: true }), reason]) {
    const { ink, fill } = await colors(part)
    assert.ok(ratio(ink, fill) >= 4.5, (await part.innerText()) + ' · contrasto ' + ratio(ink, fill))
    assert.ok(await part.evaluate(el => el.checkVisibility({ opacityProperty: true }) &&
      el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight))
  }
  assert.ok(await reason.locator('svg').isVisible())
  assert.match(await reason.innerText(), /Rifiutato.*PDF/s)
  assert.equal(await pdf.locator('.loruni-error').count(), 1)
  assert.equal(await rejected.locator('a, [role=img], img, progress').count(), 0)
  assert.equal(await rejected.getByRole('button').count(), 1)
  const unavailable = pdf.locator('.upload-trigger')
  assert.ok(await unavailable.isDisabled() && await pdf.locator('input[type=file]').isDisabled())
  assert.ok(await unavailable.evaluate(el => el.ariaInvalid === 'true' &&
    el.ariaDescribedByElements.some(part => part.innerText.includes('Rifiutato'))))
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
  const paint = el => {
    const css = getComputedStyle(el)
    return [css.color, css.backgroundColor, css.borderColor, css.boxShadow, el.innerText]
  }
  await page.mouse.move(1, 1)
  const limited = await trigger.evaluate(paint)
  await trigger.hover()
  await page.mouse.down()
  assert.deepEqual(await trigger.evaluate(paint), limited)
  await page.mouse.up()
  assert.deepEqual(await trigger.evaluate(paint), limited)
  assert.ok(await button('Rimuovi Foto.png').isEnabled())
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
  const disabledZone = page.locator('.disabled-pair[data-surface=' + (surface === 'chiaro' ? 'light' : 'dark')
    + '] [data-example=disabled] [data-upload=deposito]')
  const blocked = disabledZone.locator('.upload-trigger')
  const idle = await blocked.evaluate(paint)
  for (const event of ['dragover', 'drop']) {
    await blocked.dispatchEvent(event, { dataTransfer })
    assert.deepEqual(await blocked.evaluate(paint), idle)
    assert.equal(await disabledZone.locator('li').count(), 0)
  }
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
  const failure = grid.locator('li').filter({ hasText: 'Alba.webp' }).locator('.loruni-error')
  assert.ok(await failure.isVisible() && await failure.locator('svg').isVisible())
  await click(button('Riprova Alba.webp'))
  assert.equal(await failure.count(), 0)
  await click(button('Annulla Alba.webp'))
  assert.match(await grid.innerText(), /Annullato/)
  assert.equal(await button('Riprova Alba.webp').count(), 0)
  assert.match(await demo.innerText(), /Rifiutato/)
  await click(button('Rimuovi Menu.pdf'))
  assert.equal(await pdf.locator('li, .loruni-error, [aria-invalid=true]').count(), 0)
  assert.doesNotMatch(await pdf.innerText(), /Rifiutato|Menu\.pdf/)
  assert.ok(await unavailable.isDisabled())
  const restore = button('Ripristina campione')
  assert.ok(await restore.isEnabled())
  assert.ok(await restore.evaluate(el => el.matches(':focus')))
  await restore.press('Enter')
  assert.ok(await restore.isDisabled() && await restore.evaluate(el => el.matches(':focus')))
  assert.ok(await reason.isVisible() && await details.isVisible())
  assert.ok(await unavailable.isDisabled())
  await grid.locator('input[type=file]').setInputFiles(file)
  const local = grid.locator('li').filter({ hasText: 'Foto.png' })
  await local.waitFor()
  assert.equal(await local.getByRole('img').count(), 0)
  assert.equal(await local.getByRole('button').count(), 1)
  assert.ok(await demo.evaluate(el => el.scrollWidth <= el.clientWidth &&
    document.documentElement.scrollWidth <= innerWidth))
  checkNetwork(requests, await page.evaluate(() => window.readObjectURLs()))
  assert.deepEqual(errors, [])
  await page.close()
  console.log('PASS', width, height, surface)
}

try {
  await negativeCases()
  for (const [width, height] of [[1440,940], [390,844], [320,740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(width, height, surface)
  }
} finally {
  await browser.close()
  await server.close()
}
