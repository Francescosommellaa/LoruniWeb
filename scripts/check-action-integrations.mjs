import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4599, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4599/'
const browser = await chromium.launch({ channel: 'chrome' })

async function checkSearchPress() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  await page.goto(base + '#componenti/button')
  const search = page.locator('header .search-trigger')
  const lens = search.locator('svg')
  const scale = () => lens.evaluate(async el => {
    await Promise.all(el.getAnimations().map(a => a.finished))
    return parseFloat(getComputedStyle(el).scale)
  })
  await search.hover()
  assert.ok(await scale() > 1)
  const box = await search.boundingBox()
  await page.mouse.down()
  assert.ok(await scale() < 1, 'La pressione deve prevalere sul passaggio del mouse')
  assert.deepEqual(await search.boundingBox(), box)
  await page.mouse.up()
  await page.getByRole('searchbox').waitFor()
  assert.ok(await scale() > 1)
  await page.keyboard.press('Escape')
  assert.ok(await search.evaluate(el => el === document.activeElement))
  await page.close()
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const hit = el => touch ? el.tap() : el.click()
  const focused = el => el.evaluate(node => node === document.activeElement)
  const inspect = async buttons => {
    assert.ok(await buttons.count())
    const missing = await buttons.evaluateAll(nodes => nodes.filter(button => {
      const svg = button.querySelector('svg')
      return !button.matches('button.action-button[type=button]') || !button.ariaLabel?.trim() ||
        !svg?.checkVisibility({ opacityProperty: true }) || !svg.getBoundingClientRect().width
    }).map(button => button.ariaLabel))
    assert.deepEqual(missing, [], 'Comandi privi di Action Button o di icona visibile')
  }
  async function visit(name) {
    await page.goto(base + '#componenti/' + name)
    await page.locator('article').evaluate(async el => {
      await document.fonts.ready
      await Promise.all(el.getAnimations().map(a => a.finished))
    })
  }

  await visit('split-button')
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const search = page.locator('header').getByRole('button', { name: 'Cerca', exact: true })
    await inspect(search)
    assert.equal((await search.innerText()).trim(), '', 'Cerca mostra solo la lente anche su desktop')
    assert.equal(await search.locator('kbd').count(), 0)
    assert.ok(await search.locator('svg.lucide-search').isVisible())
    assert.ok(await search.evaluate(el => {
      const style = getComputedStyle(el)
      const box = el.getBoundingClientRect()
      return el.matches('.action-dialog[data-variant="ghost"][data-icon-only]') && box.width === box.height &&
        style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.backgroundImage === 'none' &&
        style.borderColor === 'rgba(0, 0, 0, 0)' && style.boxShadow === 'none'
    }), 'Cerca a riposo deve essere un Action Button Ghost quadrato e trasparente')
    assert.equal(await search.getAttribute('aria-keyshortcuts'), 'Control+k Meta+k')
    await hit(search)
    const field = page.getByRole('searchbox')
    assert.ok(await focused(field))
    assert.equal(await search.getAttribute('aria-controls'), await page.getByRole('dialog').getAttribute('id'))
    await field.fill('orologio')
    const clear = page.getByRole('button', { name: 'Cancella ricerca' })
    await clear.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    await inspect(clear)
    await hit(clear)
    assert.ok(await focused(field))
    await page.keyboard.press('Escape')
    assert.ok(await focused(search))

    await inspect(page.locator('.split-button > button[data-icon-only]'))
    const example = page.locator('.split-demo[data-example="icona"]')
    const main = example.getByRole('button', { name: 'Copia pagina', exact: true })
    const trigger = example.locator('button[data-chevron]')
    await hit(main)
    assert.match(await example.locator('output').innerText(), /^Copia pagina · \d+$/)
    assert.equal(await main.getAttribute('data-confirmed'), null)
    await trigger.press('ArrowDown')
    const first = example.locator('.action-popup:popover-open button').first()
    await first.waitFor()
    assert.equal(await first.innerText(), 'Copia pagina')
    await page.keyboard.press('Escape')
    assert.ok(await focused(trigger))
    for (const slug of ['date-picker', 'time-picker']) {
      await visit(slug)
      const area = page.locator('html[data-surface=' + theme + '] .' + slug + '-guide')
      const controls = area.locator('.text-input-end button[aria-haspopup=dialog]')
      await inspect(controls)
      assert.ok(await controls.locator('xpath=self::button[@disabled]').count())
      const trigger = area.locator('form .text-input-end button[aria-haspopup=dialog]')
      const editor = area.locator('form input[role=combobox]').first()
      const size = await trigger.boundingBox()
      assert.ok(size.width >= 48 && size.height >= 48)
      const icon = await trigger.locator('svg').elementHandle()
      await hit(trigger)
      const popup = area.getByRole('dialog')
      await popup.waitFor()
      assert.ok(await icon.evaluate(el => el.isConnected))
      assert.match(await trigger.getAttribute('aria-label'), /^Chiudi /)
      assert.equal(await trigger.getAttribute('aria-controls'), await popup.getAttribute('id'))
      assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.equal(await icon.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
      await page.keyboard.press('Escape')
      assert.ok(await focused(editor))
      assert.match(await trigger.getAttribute('aria-label'), /^Apri /)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await icon.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
      await trigger.press('Enter')
      await popup.waitFor()
      await hit(trigger)
      assert.ok(await popup.isHidden() && await focused(editor))
    }
    await visit('split-button')
  }
  assert.deepEqual(errors, [])
  console.log(width, 'Cerca, Split Button, calendario e orologio nei due temi OK')
  await page.close()
}

try {
  await checkSearchPress()
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
