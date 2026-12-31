import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { fieldGuide, setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4587, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height, surface, route) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  await page.goto('http://127.0.0.1:4587/#componenti/' + route)
  await setTheme(page, surface)
  const demo = fieldGuide(page, surface)
  await demo.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await demo.evaluate(el => Promise.all(el.closest('article').getAnimations().map(a => a.finished)))
  const click = el => touch ? el.tap() : el.click()
  const button = name => demo.getByRole('button', { name, exact: true })
  const glyph = demo.locator('svg.loruni-shaker')
  async function loading(scope) {
    await scope.scrollIntoViewIfNeeded()
    assert.equal(await glyph.count(), 1, route + ' · uno shaker durante l’attesa')
    assert.equal(await scope.locator('svg.loruni-shaker').count(), 1)
    assert.ok(await glyph.evaluate(el => {
      const rect = el.getBoundingClientRect()
      return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight &&
        el.getAttribute('aria-hidden') === 'true' && getComputedStyle(el).stroke === getComputedStyle(el.parentElement).color
    }))
    const motion = () => glyph.evaluate(el => el.getAnimations().map(a => a.animationName))
    assert.deepEqual(await motion(), ['shaker-parisienne'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(await motion(), [])
    assert.ok(await glyph.isVisible())
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.deepEqual(await motion(), ['shaker-parisienne'])
  }
  if (route === 'file-upload') {
    const grid = demo.locator('[aria-labelledby="componenti/file-upload/raccolta"] [data-upload="raccolta"]')
    const sample = grid.locator('li').filter({ hasText: 'Aurora.png' })
    await click(button('Avvia Aurora.png'))
    await loading(sample)
    const progress = sample.getByRole('progressbar', { name: 'Trasferimento simulato Aurora.png' })
    assert.equal(await progress.count(), 1)
    assert.equal(await progress.getAttribute('value'), null)
    assert.equal(await progress.getAttribute('aria-valuenow'), null)
    await click(button('Concludi trasferimento Aurora.png'))
    assert.equal(await glyph.count(), 0)
    assert.equal(await progress.count(), 0)
    await click(button('Verifica Aurora.png'))
    assert.equal(await glyph.count(), 0)
    await click(button('Riprova Alba.webp'))
    await loading(grid.locator('li').filter({ hasText: 'Alba.webp' }))
    await click(button('Annulla Alba.webp'))
    assert.equal(await glyph.count(), 0)
    // Hold only the synthetic file read. The original bytes and signature check are unchanged.
    await page.evaluate(() => {
      const read = Blob.prototype.arrayBuffer
      Blob.prototype.arrayBuffer = async function () {
        Blob.prototype.arrayBuffer = read
        await new Promise(resolve => { window.resumeRead = resolve })
        return read.call(this)
      }
    })
    await grid.locator('input[type=file]').setInputFiles({
      name: 'Prova.png', mimeType: 'image/png', buffer: Buffer.from('89504e470d0a1a0a', 'hex'),
    })
    const trigger = grid.locator('.upload-trigger')
    await trigger.getByText('Controllo firma…').waitFor()
    await loading(trigger)
    await page.evaluate(() => window.resumeRead())
    await grid.locator('li').filter({ hasText: 'Prova.png' }).getByText('Selezionato').waitFor()
    assert.equal(await grid.locator('progress, .loruni-shaker').count(), 0)
  } else {
    const field = page.getByRole('combobox', { name: { select: 'Sede', combobox: 'Distillato', multiselect: 'Distillati' }[route], exact: true })
    const control = demo.locator('.loruni-select').filter({ has: field })
    if (route === 'combobox') await click(button('Simula il caricamento'))
    if (route === 'multiselect') await click(button('Pagina successiva'))
    const before = await field.boundingBox()
    assert.equal(await field.getAttribute('aria-busy'), 'true')
    await loading(control)
    assert.ok(await field.isDisabled())
    assert.ok(await field.evaluate(el => el.matches(':disabled') && el.ariaDescribedByElements
      .some(n => n.getAttribute('role') === 'status' && n.textContent.includes('Caricamento in corso…'))))
    assert.equal(await control.locator('button:enabled').count(), 0)
    if (route !== 'select') assert.ok(await button('Apri ' + (route === 'combobox' ? 'Distillato' : 'Distillati')).isDisabled())
    const point = await field.boundingBox()
    const coords = [point.x + point.width / 2, point.y + point.height / 2]
    if (touch) await page.touchscreen.tap(...coords)
    else await page.mouse.click(...coords)
    const list = demo.getByRole('listbox')
    assert.equal(await field.getAttribute('aria-expanded'), 'false')
    assert.equal(await list.count(), 0)
    assert.equal(await list.getByRole('option').count(), 0)
    assert.equal(await glyph.count(), 1)
    assert.ok(await field.evaluate(el => el !== document.activeElement))
    if (route === 'multiselect') {
      await page.waitForFunction(el => !el.disabled, await field.elementHandle())
      await click(field)
      await click(button('Selezionate'))
      assert.equal(await glyph.count(), 0)
      await click(button('Tutte'))
      assert.equal(await glyph.count(), 0)
      await list.getByRole('option', { name: 'Whisky' }).waitFor()
      await field.press('Escape')
    } else {
      await click(button('Mostra le opzioni'))
    }
    assert.ok(await field.isEnabled())
    assert.equal(await glyph.count(), 0)
    assert.equal(await field.getAttribute('aria-busy'), null)
    const after = await field.boundingBox()
    assert.deepEqual([after.width, after.height], [before.width, before.height])
    if (route === 'combobox') {
      await field.fill('g')
      await loading(control)
      await field.fill('ru')
      await list.getByRole('option', { name: 'Rum' }).waitFor()
      assert.equal(await glyph.count(), 0)
      await field.fill('x')
      await field.press('Escape')
      assert.equal(await glyph.count(), 0)
    }
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, surface, route, 'OK')
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const surface of ['chiaro', 'scuro']) {
      const results = await Promise.allSettled(['select', 'combobox', 'multiselect', 'file-upload']
        .map(route => check(width, height, surface, route)))
      const failures = results.filter(r => r.status === 'rejected')
      if (failures.length) throw new AggregateError(failures.map(r => r.reason))
    }
  }
} finally {
  await browser.close()
  await server.close()
}
