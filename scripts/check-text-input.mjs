import { assertKeyboardField, assertPointerField } from './field-focus.mjs'
import { setTheme } from './studio-theme.mjs'
// Run after studio:build. The optional third argument selects the deployed Studio.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { build, preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, rollupOptions: { input: 'scripts/input-reference.tsx', output: { format: 'iife' } } },
})
const browser = await chromium.launch({ channel: 'chrome' })
const studio = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4265, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4265/'
const errors = []
const focused = locator => locator.evaluate(el => el === document.activeElement)
const box = locator => locator.evaluate(el => {
  const { offsetTop, offsetLeft, offsetWidth, offsetHeight } = el
  return [offsetTop, offsetLeft, offsetWidth, offsetHeight]
})
const style = (locator, prop) => locator.evaluate((el, key) => getComputedStyle(el).getPropertyValue(key).trim(), prop)
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    page.setDefaultTimeout(5000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    await page.goto(base + '#componenti')
    const entry = page.getByRole('link', { name: 'Input', exact: true })
    assert.ok(await entry.isVisible(), 'Input manca nel catalogo')
    const activate = el => touch ? el.tap() : el.click()
    await activate(entry)
    await page.getByRole('heading', { name: 'Input', exact: true }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    const surfaces = new Set()
    const requests = []
    page.on('request', r => { if (['fetch', 'xhr', 'document', 'ping'].includes(r.resourceType())) requests.push(r.resourceType()) })
    for (const name of ['Fondo chiaro', 'Fondo scuro']) {
      await setTheme(page, name)
      const area = page.locator('article.component-documentation.input-guide')
      const theme = name === 'Fondo chiaro' ? 'light' : 'dark'
      assert.equal(await area.locator('.example-row[data-surface=' + theme + ']').count(), 12)
      assert.equal(page.url(), base + '#componenti/input')
      const input = label => area.getByLabel(label, { exact: true })
      const text = input('Nome'), email = input('Email'), password = input('Password')
      const search = input('Cerca'), tel = input('Telefono')
      const reference = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
      reference.setDefaultTimeout(5000)
      reference.on('pageerror', e => errors.push(e.message))
      await reference.setContent('<!doctype html><html data-surface="' + theme + '"><head><base></head><body><div id="root"></div></body></html>')
      await reference.locator('base').evaluate((el, href) => { el.href = href }, base)
      for (const url of await page.locator('link[rel=stylesheet]').evaluateAll(links => links.map(link => link.href))) {
        await reference.addStyleTag({ url })
      }
      await reference.addScriptTag({ content: output.find(chunk => chunk.type === 'chunk').code })
      const url = reference.getByLabel('Link completo', { exact: true })
      await url.waitFor()
      await reference.evaluate(() => document.fonts.ready)
      const readonly = input('In sola lettura'), disabled = input('Disabilitato')
      for (const [field, type, size] of [[text, 'text', 48], [email, 'email', 48], [password, 'password', 48],
        [tel, 'tel', 40], [url, 'url', 40], [search, 'search', 32], [input('Indirizzo'), 'text', 40]]) {
        assert.equal(await field.getAttribute('type'), type)
        assert.equal((await field.boundingBox()).height, size)
        assert.equal(await style(field, 'border-radius'), size === 32 ? '8px' : '12px')
        assert.match(await style(field, 'font-family'), /Arimo/)
        if (!touch) {
          await field.hover()
          assert.equal(await style(field, '--gesture'), 'text')
          assert.match(await style(field, 'cursor'), /cursor-text/)
        }
      }
      await url.fill('esempio')
      assert.ok(await url.evaluate(el => el.validity.typeMismatch))
      await url.fill('https://example.org')
      assert.ok(await url.evaluate(el => el.validity.valid))
      const fixed = reference.getByLabel('Affissi').locator('..')
      assert.deepEqual(await fixed.locator('.input-affix:visible').allInnerTexts(), ['@', '%'])
      assert.equal(await fixed.locator('svg:visible').count(), 0)
      const action = reference.getByLabel('Azione', { exact: true }).locator('..')
      assert.equal(await action.locator('svg:visible').count(), 1)
      await activate(action.getByRole('button', { name: 'Cancella Azione' }))
      assert.equal(await action.locator('input').inputValue(), '')
      await reference.close()
      surfaces.add(await style(text, 'background-color'))
      assert.equal(await style(text, 'padding-inline-start'), '12px')
      assert.equal(await style(text, 'border-left-color'), 'rgba(0, 0, 0, 0)')
      const initial = await box(text)
      if (!touch) {
        await text.hover()
        assert.notEqual(await style(text, 'border-left-color'), 'rgba(0, 0, 0, 0)')
        assert.deepEqual(await box(text), initial)
      }
      await activate(text)
      await assertPointerField(text)
      await text.press('Shift+Tab')
      await page.keyboard.press('Tab')
      await assertKeyboardField(text)
      assert.equal(await style(text, 'outline-width'), '2px')
      assert.equal(await style(text, 'outline-offset'), '2px')
      await text.fill('Aurora')
      await text.press('Control+a')
      assert.deepEqual(await text.evaluate(el => [el.selectionStart, el.selectionEnd]), [0, 6])
      assert.notEqual(await text.evaluate(el => getComputedStyle(el, '::selection').backgroundColor), 'rgba(0, 0, 0, 0)')
      assert.deepEqual(await box(text), initial)
      const before = await box(password)
      assert.ok(await email.evaluate(el => el.required && el.autocomplete === 'email' && el.inputMode === 'email'))
      const described = () => email.evaluate(el => el.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id).innerText))
      await email.fill('aurora')
      assert.notEqual(await email.getAttribute('aria-invalid'), 'true')
      await email.press('Tab')
      assert.equal(await email.getAttribute('aria-invalid'), 'true')
      assert.ok((await described()).includes('Controlla il formato.'))
      assert.deepEqual(await box(password), before)
      await email.fill('aurora@example.org')
      assert.notEqual(await email.getAttribute('aria-invalid'), 'true')
      assert.ok(!(await described()).includes('Formato corretto.'))
      await email.press('Tab')
      assert.ok((await described()).includes('Formato corretto.'))
      assert.deepEqual(await box(password), before)
      await password.fill('Campione')
      await password.evaluate(el => el.setSelectionRange(2, 5))
      const eyes = area.getByRole('button', { name: 'Mostra password' })
      assert.equal(await eyes.count(), 2)
      assert.ok(await input('Chiave di accesso').locator('..').getByRole('button', { name: 'Mostra password' }).isDisabled())
      const show = password.locator('..').getByRole('button', { name: 'Mostra password' })
      await activate(show)
      assert.equal(await password.getAttribute('type'), 'text')
      assert.equal(await password.inputValue(), 'Campione')
      assert.deepEqual(await password.evaluate(el => [el.selectionStart, el.selectionEnd]), [2, 5])
      await area.getByRole('button', { name: 'Nascondi password' }).press('Enter')
      assert.equal(await password.getAttribute('type'), 'password')
      assert.equal(await password.inputValue(), 'Campione')
      const clear = area.getByRole('button', { name: 'Cancella Cerca' })
      assert.ok(!await clear.isVisible())
      const searchBox = await box(search)
      await search.fill('Menta')
      assert.ok(await clear.isVisible())
      await search.press('Tab')
      assert.ok(await focused(clear))
      await clear.press('Space')
      assert.ok(await focused(search))
      assert.equal(await search.inputValue(), '')
      assert.ok(!await clear.isVisible())
      await search.fill('Arancia')
      await activate(clear)
      assert.equal(await search.inputValue(), '')
      assert.deepEqual(await box(search), searchBox)
      await search.fill('Lime')
      await search.dispatchEvent('keydown', { key: 'Escape', isComposing: true })
      assert.equal(await search.inputValue(), 'Lime')
      await search.press('Escape')
      assert.equal(await search.inputValue(), '')
      assert.ok(await focused(search))
      assert.ok(!await clear.isVisible())
      assert.equal(await search.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown',
        { key: 'Escape', bubbles: true, cancelable: true }))), true)
      const domain = input('Lotto')
      const affixes = domain.locator('..').locator('.input-affix')
      assert.deepEqual(await affixes.allInnerTexts(), ['LOT-', '-IT'])
      assert.ok(await domain.evaluate(el => {
        const [start, end] = el.parentElement.querySelectorAll('.input-affix')
        const css = getComputedStyle(el)
        const box = el.getBoundingClientRect()
        const left = box.x + parseFloat(css.paddingLeft)
        const right = box.right - parseFloat(css.paddingRight)
        return start.getBoundingClientRect().right <= left && end.getBoundingClientRect().x >= right &&
          right - left > 48 && [start, end].every(n => n.checkVisibility({ opacityProperty: true }) &&
            n.offsetWidth > 0 && n.scrollWidth <= n.clientWidth &&
            el.getAttribute('aria-describedby').split(' ').includes(n.id))
      }))
      await domain.fill('esempio')
      await domain.press('Escape')
      assert.equal(await domain.inputValue(), 'esempio')
      await activate(area.getByRole('button', { name: 'Cancella Lotto', exact: true }))
      assert.equal(await domain.inputValue(), '')
      assert.ok(await focused(domain))
      assert.deepEqual(await affixes.allInnerTexts(), ['LOT-', '-IT'])
      await tel.fill('1234567890123456789012')
      assert.equal((await tel.inputValue()).length, 20)
      await activate(readonly)
      assert.ok(await focused(readonly))
      assert.equal(await readonly.isEditable(), false)
      assert.ok(await disabled.isDisabled())
      assert.equal(await area.getByRole('button', { name: /Cancella (In sola lettura|Disabilitato)/ }).count(), 0)
      assert.equal(await text.inputValue(), 'Aurora')
      await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
      await text.focus()
      assert.equal(await text.evaluate(el => el.getAnimations().length), 0)
      assert.equal(await style(text, 'outline-style'), 'solid')
      await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' })
      assert.ok(await area.evaluate(el => el.scrollWidth <= el.clientWidth))
    }
    assert.equal(surfaces.size, 2)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(requests, [])
    assert.deepEqual(errors, [])
    console.log(width, 'PASS · due superfici, sei tipi, tre taglie, stati e comandi')
    await page.close()
  }
} finally {
  await browser.close()
  await studio?.close()
}
