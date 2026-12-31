import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { bannerReference } from './mount-banner.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []

async function check(width, height, theme) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const verify = (ok, message) => {
    if (!ok) failures.push(width + ' ' + theme + ' · ' + message)
  }
  page.on('pageerror', error => failures.push(error.message))
  page.on('console', message => { if (message.type() === 'error') failures.push(message.text()) })
  const button = (parent, name) => parent.getByRole('button', { name, exact: true })
  const activate = el => width < 700 ? el.tap() : el.click()
  const guide = async route => {
    await page.goto(base + '#componenti/' + route)
    await page.locator('article.' + route + '-guide').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  }

  async function empty(input, label, invalid, phrase) {
    await input.scrollIntoViewIfNeeded()
    const result = await input.evaluate(el => {
      const shown = node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0
      const hint = getComputedStyle(el, '::placeholder')
      const status = el.closest('.loruni-field').querySelector('.field-status')
      const linked = el.getAttribute('aria-describedby')?.split(' ') || []
      return {
        hint: !el.value && shown(el) && el.matches(':placeholder-shown') && hint.opacity === '1' &&
          hint.fontStyle === 'italic' && hint.color !== 'rgba(0, 0, 0, 0)' && el.placeholder.trim(),
        marked: el.getAttribute('aria-invalid') === 'true',
        message: Boolean(status && shown(status) && status.innerText.trim()),
        linked: status && linked.includes(status.id),
      }
    })
    verify(result.hint && (!phrase || result.hint === phrase), label + ' · segnaposto')
    verify(result.marked === invalid && result.message === invalid && (!invalid || result.linked),
      label + (invalid ? ' · errore visibile e associato' : ' · vuoto neutro'))
  }

  async function erase(input, value) {
    await input.fill(value)
    assert.equal(await input.inputValue(), value)
    assert.equal(await input.getAttribute('aria-invalid'), null)
    assert.ok(await input.evaluate(el => !el.matches(':placeholder-shown') && getComputedStyle(el).fontStyle === 'normal'))
    await input.press('Control+a')
    await input.press('Backspace')
    assert.equal(await input.inputValue(), '')
  }

  async function confirmation(parent, phrase) {
    const field = parent.getByRole('textbox')
    const action = button(parent, 'Elimina ricetta')
    await empty(field, phrase + ' iniziale', false, phrase)
    assert.ok(await action.isDisabled())
    const before = await parent.evaluate(node => node.offsetHeight)
    await erase(field, phrase)
    await empty(field, phrase + ' cancellato', true, phrase)
    assert.equal(await parent.evaluate(node => node.offsetHeight), before)
    await field.press('Enter')
    assert.ok(await action.isDisabled() && await field.isVisible())
    await field.fill(phrase + ' ')
    assert.ok(await action.isDisabled())
    await field.fill(phrase)
    assert.ok(await action.isEnabled())
    assert.equal(await field.getAttribute('aria-invalid'), null)
    return field
  }

  await guide('destructive-confirmation-input')
  await setTheme(page, theme)
  const form = page.locator('article form')
  const field = await confirmation(form, 'Luna-07')
  await field.press('Enter')
  assert.equal(await form.locator('output').innerText(), 'Ricetta eliminata.')
  await empty(field, 'Dopo la conferma', false, 'Luna-07')
  const draft = page.getByRole('textbox', { name: /Tramonto/ })
  await erase(draft, 'Tramonto')
  await empty(draft, 'Bozza', true, 'Tramonto')

  await guide('destructive-action-modal')
  const open = async name => {
    await activate(button(page.locator('article'), name))
    const panel = page.getByRole('dialog', { name, exact: true })
    await panel.waitFor()
    await panel.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    return panel
  }
  const dialog = await open('Elimina ricetta')
  const modalField = await confirmation(dialog, 'Luna')
  await erase(modalField, 'Luna')
  await modalField.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await open('Elimina ricetta')
  await empty(modalField, 'Riapertura', false, 'Luna')

  await page.keyboard.press('Escape')
  await guide('modal')
  for (const [title, names] of [['Rinomina la lista', ['Nome della lista']], ['Modifica la ricetta', ['Cocktail', 'Guarnizione']]]) {
    const panel = await open(title)
    for (const name of names) {
      const input = panel.getByRole('textbox', { name, exact: true })
      const original = await input.inputValue()
      await erase(input, original)
      await empty(input, name, true)
      assert.ok(await button(panel, 'Salva').isDisabled())
      await input.fill(original)
      assert.equal(await input.getAttribute('aria-invalid'), null)
      assert.ok(await button(panel, 'Salva').isEnabled())
    }
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden' })
  }

  for (const [route, name, value, required] of [
    ['input', 'Cocktail', 'Luna', true], ['label', 'pH della miscela', '3,5', true],
    ['input', 'Email', 'aurora@example.org', true], ['textarea', 'Messaggio', 'Un cocktail fresco', true],
    ['textarea', 'Ingredienti', 'Salvia'], ['banner', 'Descrizione', 'Oggi'],
    ['breadcrumbs', 'Pagina corrente', 'Aurora'], ['collapse', 'Guarnizione', 'Menta'],
    ['cursor', 'Nome del cocktail', 'Vortice'],
  ]) {
    await guide(route)
    const scope = route === 'banner' ? await bannerReference(page) : page
    const input = scope.getByRole('textbox', { name, exact: true })
    await erase(input, value)
    await input.press('Tab')
    await empty(input, route + ' · ' + name, Boolean(required))
    if (route === 'banner') assert.equal(await scope.locator('.banner-description').count(), 0)
    await input.fill(value)
    assert.equal(await input.getAttribute('aria-invalid'), null)
    if (route === 'banner') {
      assert.equal(await scope.locator('.banner-description').innerText(), value)
      await scope.evaluate(el => { el.dispatchEvent(new Event('dispose')); el.remove() })
    }
  }

  await guide('action-button')
  const search = (await open('Cerca un cocktail')).getByRole('searchbox')
  await search.fill('Luna')
  await search.press('Escape')
  await empty(search, 'Ricerca', false)
  await page.close()
  console.log(width, theme, '· verifiche completate')
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
  assert.equal(failures.length, 0, failures.join('\n'))
} finally {
  await browser.close()
  await server?.close()
}
