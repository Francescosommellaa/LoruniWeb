import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createElement as element } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer, preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { assertDisabledAction, paint, ratio } from './disabled-contrast.mjs'
import { checkGrayText } from './disabled-reference.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const url = process.argv[3] || 'http://127.0.0.1:4667/'
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4667, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []

async function check(width, height, renderNote) {
  const options = { viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' }
  const page = await browser.newPage(options)
  page.on('pageerror', error => failures.push(error.message))
  await page.goto(url + '#componenti/fieldset')
  const group = id => page.locator('.fieldset-guide [aria-labelledby="componenti/fieldset/' + id + '"] .example-row fieldset')
  const on = group('base')
  const off = group('disabled')
  const partial = group('senza-piede')
  await off.waitFor()
  const lab = await browser.newPage(options)
  const styles = await page.evaluate(() => Array.from(document.styleSheets, s => s.href).filter(Boolean))
  const shape = el => [el.innerText, el.offsetWidth, el.offsetHeight,
    ...Array.from(el.querySelectorAll('input'), n => [n.name, n.checked, n.offsetWidth, n.offsetHeight])]
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    const target = theme === 'light' ? [189, 189, 190] : [69, 69, 72]
    const ink = async (item, name) => {
      const actual = (await paint(item)).ink
      if (String(actual) !== String(target)) failures.push([width, theme, name, actual])
    }
    for (const group of [on, off]) assert.equal(await group.locator('.fieldset-note').count(), 0)
    for (const selector of ['legend', '.fieldset-description', '.field-label']) {
      const labels = off.locator(selector)
      assert.equal(await labels.count(), selector === '.field-label' ? 2 : 1)
      for (const label of await labels.all()) await ink(label, selector)
    }
    // The public save examples have no side note. Exercise the optional slot in isolation.
    await lab.setContent('<!doctype html><html data-surface="' + theme + '"><body>' + renderNote(theme) + '</body></html>')
    for (const url of styles) await lab.addStyleTag({ url })
    await lab.evaluate(() => document.fonts.ready)
    const note = lab.locator('fieldset:disabled .fieldset-note')
    assert.equal(await note.count(), 1)
    assert.equal(await note.innerText(), 'Solo in questa anteprima.')
    assert.ok(await note.evaluate(n => n.checkVisibility({ opacityProperty: true, visibilityProperty: true })))
    await ink(note, 'nota')
    await lab.emulateMedia({ forcedColors: 'active' })
    await checkGrayText(note)
    await lab.emulateMedia({ forcedColors: 'none' })
    for (const selector of ['.field-label', '.field-hint']) await ink(partial.locator(selector).last(), 'parziale ' + selector)
    const available = (await paint(on.locator('legend'))).ink
    assert.ok(ratio(available, target) >= 3)
    assert.deepEqual((await paint(partial.locator('.field-label').first())).ink, available)
    assertDisabledAction(await paint(off.locator('button')), 'primary', theme)
    assert.equal(await off.locator(':disabled').count(), 3)
    assert.ok(await off.evaluate(el => getComputedStyle(el).boxShadow === 'none' && getComputedStyle(el).opacity === '1'))
    if (JSON.stringify(await on.evaluate(shape)) !== JSON.stringify(await off.evaluate(shape))) {
      failures.push([width, theme, 'contenuto o geometria diversi'])
    }
    console.log(width, theme, 'legenda', (await paint(off.locator('legend'))).ink, 'atteso', target)
  }
  await lab.close()
  await page.emulateMedia({ forcedColors: 'active' })
  const forced = await off.evaluate(el => {
    const sample = document.createElement('span')
    sample.style.color = 'GrayText'
    document.body.append(sample)
    const color = getComputedStyle(sample).color
    sample.remove()
    return [...el.querySelectorAll('legend,.fieldset-description,.field-label,.fieldset-note')]
      .every(n => getComputedStyle(n).color === color)
  })
  if (!forced) failures.push([width, 'GrayText'])
  await page.goto(url + '#componenti/link/disabled')
  const rule = page.locator('[aria-labelledby="componenti/link/disabled"] > p')
  await rule.waitFor()
  const text = await rule.innerText()
  for (const token of ['#BDBDBE', '#454548', 'GrayText']) if (!text.includes(token)) failures.push([width, token])
  await page.close()
}

// Native fieldset disabling alone cannot strip destinations or stop Button's JS wave.
async function nestedControls() {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  try {
    const component = async name => (await vite.ssrLoadModule('/src/components/' + name + '.tsx'))[name]
    const Fieldset = await component('Fieldset')
    const Link = await component('Link')
    const NavigationLink = await component('NavigationLink')
    const Button = await component('Button')
    const render = disabled => renderToStaticMarkup(element(Fieldset, {
      legend: 'Carta', disabled, note: element(Link, { href: '#note', target: '_blank' }, 'Note'),
      actions: element(Button, null, 'Salva'),
    }, element(Fieldset, { legend: 'Dettagli' },
      element(NavigationLink, { href: '#menu', 'aria-current': 'page', surface: 'ghost' }, 'Menu'))))
    const blocked = render(true)
    if ((blocked.match(/role="link" aria-disabled="true"/g) ?? []).length !== 2 ||
      / (href|target|aria-current)=|nuova scheda|button-wave/.test(blocked)) failures.push('Azioni interne ancora disponibili')
    const active = render(false)
    assert.match(active, /href="#note"/)
    assert.match(active, /href="#menu"/)
    assert.match(active, /button-wave/)
    return surface => renderToStaticMarkup(element(Fieldset, {
      legend: 'Carta dei cocktail', surface, disabled: true, note: 'Solo in questa anteprima.',
      actions: element(Button, { variant: 'primary' }, 'Salva'),
    }))
  } finally {
    await vite.close()
  }
}

try {
  const renderNote = await nestedControls()
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size, renderNote)
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server?.close()
}
