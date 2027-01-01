import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { paint, ratio } from './disabled-contrast.mjs'

const sizes = ['dimensioni', 'Dimensioni']
const disabled = ['disabled', 'Campi disabilitati']
const validation = ['validazione', 'Validazione']
const menus = [sizes, disabled, ['caricamento', 'Caricamento ed elenco vuoto'], validation]
const sliders = [['continuo', 'Regolazione continua'], ['disabled', 'Controlli disabilitati'],
  ['regolazioni', 'Regolazioni']]
const sections = {
  breadcrumbs: [['percorso', 'Percorso e dimensioni'], ['stati', 'Stati del link'],
    ['pagina-corrente', 'Pagina corrente'], ['menu', 'Percorso compresso'], ['testo', 'Testo lungo']],
  textarea: [sizes, disabled, ['indirizzo', 'Compilazione automatica'], validation, ['sola-lettura', 'Sola lettura']],
  select: [sizes, ['due-livelli', 'Scelta a due livelli'], ...menus.slice(1)], combobox: menus, multiselect: menus,
  'date-picker': [sizes, ['calendario', 'Date disponibili'], disabled, validation],
  'time-picker': [sizes, ['orologio', 'Orari disponibili'], disabled, validation],
  checkbox: [sizes, ['disabled', 'Opzioni disabilitate'], ['gruppo', 'Selezione collettiva'], validation],
  'radio-button': [sizes, ['disabled', 'Gruppi disabilitati'], validation],
  slider: [sizes, ...sliders],
  'range-slider': [sizes, ['estremi', 'Estremi coincidenti'], ...sliders],
  'file-upload': [['superficie', 'Superficie'], ['deposito', 'Deposito'], ['raccolta', 'Raccolta'], disabled, validation],
  banner: [sizes, ['icona', 'Con icona'], ['azione', 'Con azione'], ['collegamento', 'Con collegamento'],
    ['chiusura', 'Con chiusura'], ['disabled', 'Disabilitato']],
  brace: [['scorrimento', 'Scorrimento verticale']],
  'icon-circle': [sizes, ['colori', 'Colori'], ['evidenza', 'Fondo pieno'],
    ['stato', 'Cambio di stato'], ['giudizio', 'Giudizio in Feedback']],
  cursor: [['scena', 'Scia di fumo'], ['gesti', 'Gesti del cursore'], ['video', 'Riproduci e metti in pausa']],
}

function checkSections(results) {
  assert.equal(new Set(results.map(([hash]) => hash)).size, results.length, 'Destinazioni univoche')
  let total = 0
  for (const [slug, examples] of Object.entries(sections)) {
    const page = '#componenti/' + slug
    assert.equal(results.filter(([hash]) => hash === page).length, 1, page)
    const expected = [...examples, ['guida', 'Buone pratiche']].map(([id, title]) => [page + '/' + id, title])
    assert.deepEqual(results.filter(([hash]) => hash.startsWith(page + '/')), expected, page)
    total += expected.length
  }
  assert.equal(total, 83)
}

// Compare the decoded frame with the local artwork. Only the radius, blend
// weights and scale vary while Cursor interpolates between its own glyphs.
const cursorDir = new URL('../src/components/cursor/', import.meta.url)
const normalize = svg => svg.replace(/>\s+</g, '><').replace(/ r="[\d.e+-]+"/g, ' r="*"')
const glyphs = new Set()
const outline = /^(<svg[^>]*>\s*(?:<circle[^>]*\/>\s*){2})([\s\S]+)<\/svg>\s*$/
const artwork = file => normalize(readFileSync(new URL(file, cursorDir), 'utf8')).match(outline)
const [, ring] = artwork('cursor-rest.svg')
for (const file of readdirSync(cursorDir)) {
  const name = file.match(/^cursor-([\w-]+)\.svg$/)?.[1]
  if (name) glyphs.add(artwork(file)[2].replaceAll('mark', name))
}

function cursorRequest(url, type) {
  const asset = new URL(url)
  return type === 'image' && asset.protocol === 'blob:' && asset.origin === 'http://127.0.0.1:4399' &&
    !asset.search && !asset.hash && /^http:\/\/127\.0\.0\.1:4399\/[\da-f-]{36}$/.test(asset.pathname)
}
const frame = 'blob:http://127.0.0.1:4399/00000000-0000-4000-8000-000000000001'
assert.ok(cursorRequest(frame, 'image'))
assert.ok(!cursorRequest(frame, 'script'))
assert.ok(!cursorRequest(frame.replace('4399', '4400'), 'image'))
assert.ok(!cursorRequest(frame + '?query', 'image'))

// A local URL with matching artwork alone cannot distinguish a File from a generated frame.
function observeFrames() {
  const create = URL.createObjectURL
  const frames = new Set()
  URL.createObjectURL = function (blob) {
    const url = create.call(URL, blob)
    if (blob instanceof Blob && !(blob instanceof File) && blob.type === 'image/svg+xml') frames.add(url)
    return url
  }
  window.cursorFrames = () => [...frames]
}

async function checkCursor(request, registered) {
  assert.ok(cursorRequest(request.url(), request.resourceType()))
  assert.ok(registered.has(request.url()), 'Fotogramma non generato nella pagina')
  const response = await request.response()
  assert.equal(response?.status(), 200)
  assert.equal(response.headers()['content-type'], 'image/svg+xml')
  const svg = normalize(await response.text())
  const parsed = svg.match(outline)
  assert.ok(parsed, 'SVG estraneo a Cursor')
  const [, header, contents] = parsed
  assert.equal(header, ring)
  const groups = contents.split(/(?=<g opacity=")/)
  for (const group of groups) {
    const symbol = group.match(/^<g opacity="[\d.e+-]+" transform="translate\(16 16\) scale\([\d.e+-]+\) translate\(-16 -16\)">([\s\S]+)<\/g>$/)
    assert.ok(symbol && glyphs.has(symbol[1]), 'disegno SVG estraneo a Cursor')
  }
}

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4399, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const probe = await browser.newPage()
  await probe.goto('http://127.0.0.1:4399/')
  await probe.evaluate(observeFrames)
  const [images, file, generated] = await probe.evaluate(() => {
    const type = { type: 'image/svg+xml' }
    const file = URL.createObjectURL(new File(['<svg/>'], 'cursor.svg', type))
    const generated = URL.createObjectURL(new Blob(['<svg/>'], type))
    const images = window.cursorFrames()
    URL.revokeObjectURL(file)
    URL.revokeObjectURL(generated)
    return [images, file, generated]
  })
  assert.deepEqual(images, [generated])
  const request = url => ({ url: () => url, resourceType: () => 'image' })
  for (const url of [file, frame]) {
    await assert.rejects(checkCursor(request(url), new Set(images)), /Fotogramma non generato/)
  }
  await assert.rejects(checkCursor({ ...request(generated), response: () => ({
    status: () => 200, headers: () => ({ 'content-type': 'image/svg+xml' }), text: () => '<svg/>',
  }) }, new Set(images)), /SVG estraneo/)
  await probe.close()
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
    page.setDefaultTimeout(4000)
    await page.addInitScript(observeFrames)
    await page.goto('http://127.0.0.1:4399/#componenti/button')
    const open = page.locator('header').getByRole('button', { name: 'Cerca', exact: true })
    assert.equal(await open.count(), 1)
    assert.equal(await page.locator('.button-index').count(), 0)
    const panel = page.getByRole('dialog', { name: 'Cerca nello Studio' })
    const links = panel.getByRole('link')
    const field = panel.getByRole('searchbox')
    const focus = el => el.evaluate(node => node === document.activeElement)
    const requests = []
    const assets = await page.evaluate(() => Array.from(document.querySelectorAll('link[rel=icon]'), el => el.href))
    page.on('request', request => requests.push(request))
    for (const mode of ['light', 'dark']) {
      await setTheme(page, mode)
      if (width < 700) await open.tap()
      else await open.click()
      assert.ok(await focus(field))
      assert.ok(await field.evaluate(el => el.matches(':placeholder-shown') &&
        getComputedStyle(el, '::placeholder').fontStyle === 'italic'))
      const placeholder = await paint(field)
      assert.deepEqual(placeholder.ink, mode === 'dark' ? [189, 189, 190] : [105, 105, 107])
      assert.ok(ratio(placeholder.ink, placeholder.fill) >= 4.5)
      const separator = panel.locator(':scope > .loruni-separatore')
      const line = () => separator.evaluate(el => getComputedStyle(el).borderTopColor)
      const rest = await line()
      const ink = mode === 'dark' ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)'
      const integrated = async (keyboard = false) => {
        assert.ok(await focus(field))
        assert.deepEqual(await field.evaluate(el => [getComputedStyle(el).outlineStyle,
          el.getAnimations().some(a => a.animationName === 'impulso-soft')]), ['none', false])
        assert.ok(await separator.isVisible())
        assert.equal(await line(), keyboard ? ink : rest)
      }
      assert.notEqual(rest, ink)
      await integrated()
      assert.equal(await links.count(), 394)
      assert.equal(await panel.locator('a[href="#componenti/split-button/disabled"]').innerText(), 'Disabilitato')
      const results = await links.evaluateAll(nodes => nodes.map(a => [a.hash, a.innerText]))
      checkSections(results)
      const video = '#componenti/cursor/video'
      const gestures = results.find(([hash]) => hash === '#componenti/cursor/gesti')
      assert.throws(() => checkSections(results.filter(([hash]) => hash !== video)), assert.AssertionError)
      assert.throws(() => checkSections(results.map(row => row[0] === video ? gestures : row)), assert.AssertionError)
      assert.throws(() => checkSections(results.filter(([hash]) => hash !== '#componenti/banner/chiusura')),
        assert.AssertionError)
      assert.throws(() => checkSections(results.filter(([hash]) => hash !== '#componenti/icon-circle/giudizio')),
        assert.AssertionError)
      assert.throws(() => checkSections(results.filter(([hash]) => hash !== '#componenti/select/disabled')),
        assert.AssertionError)
      assert.deepEqual(await panel.locator('a[href^="#componenti/number-input"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/number-input', ...['dimensioni', 'contatore', 'affissi', 'valute', 'percentuali', 'arrotondati',
          'ricetta', 'magazzino', 'disabled', 'validazione', 'sola-lettura', 'guida'].map(id => '#componenti/number-input/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/destructive-confirmation-input"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/destructive-confirmation-input', ...['base', 'disabled', 'errore', 'guida'].map(id => '#componenti/destructive-confirmation-input/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/input"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/input', ...['dimensioni', 'affissi', 'segmenti', 'ricerca', 'scorciatoia', 'etichetta',
          'arrotondati', 'icone', 'password', 'disabled', 'validazione', 'sola-lettura',
          'guida'].map(id => '#componenti/input/' + id)])
      assert.equal(await panel.locator('a[href="#componenti/text-input"]').count(), 0)
      assert.deepEqual(await panel.locator('a[href^="#componenti/label"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/label', ...['base', 'campo', 'grafia', 'disabled',
          'guida'].map(id => '#componenti/label/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/modal"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/modal', ...['base', 'scorrimento', 'singola', 'riquadro', 'focus', 'campo', 'mobile', 'combobox',
          'toast', 'disabilitate', 'guida'].map(id => '#componenti/modal/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/empty-state"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/empty-state', ...['base', 'azione', 'risultati',
          'guida'].map(id => '#componenti/empty-state/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/error"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/error', ...['dimensioni', 'base', 'etichetta', 'senza-etichetta', 'card', 'card-azione',
          'riferimento', 'guida'].map(id => '#componenti/error/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/destructive-action-modal"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/destructive-action-modal', ...['irreversibile', 'reversibile',
          'caricamento', 'errore', 'guida'].map(id => '#componenti/destructive-action-modal/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/choicebox"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/choicebox', ...['singola', 'multipla', 'opzione', 'gruppo',
          'guida'].map(id => '#componenti/choicebox/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/video"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/video', ...['base', 'senza-ripetizione', 'senza-controlli',
          'guida'].map(id => '#componenti/video/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/avatar"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/avatar', ...['foto', 'iniziali',
          'recensione', 'valutazione', 'guida'].map(id => '#componenti/avatar/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/filtri"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/filtri', ...['base', 'multipli', 'lista', 'suggerimenti', 'permanenti', 'si-no', 'sola-lettura',
          'guida'].map(id => '#componenti/filtri/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/fieldset"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/fieldset', ...['base', 'senza-piede', 'senza-titolo', 'gruppi', 'disabled', 'errore', 'avviso',
          'guida'].map(id => '#componenti/fieldset/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/scroller"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/scroller', ...['verticale', 'orizzontale', 'libero',
          'verticale-pulsanti', 'orizzontale-pulsanti', 'guida'].map(id => '#componenti/scroller/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/mostra-altro"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/mostra-altro', ...['base', 'aperto', 'senza-bordo',
          'guida'].map(id => '#componenti/mostra-altro/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/badge"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/badge', ...['dimensioni', 'varianti', 'evidenza', 'icone', 'percorso', 'stato', 'guida'].map(id => '#componenti/badge/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/status-dot"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/status-dot', ...['base', 'etichetta', 'passaggi',
          'guida'].map(id => '#componenti/status-dot/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/tooltip"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/tooltip', ...['posizione', 'immediato', 'allineamento',
          'contenuto', 'stato', 'comando', 'aspetto', 'guida'].map(id => '#componenti/tooltip/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/toast"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/toast', ...['base', 'righe', 'jsx', 'link', 'persistente',
          'azione', 'annulla', 'successo', 'avviso', 'errore', 'guida'].map(id => '#componenti/toast/' + id)])
      assert.equal(await panel.locator('a[href="#componenti/switch/preferenze"]').count(), 0)
      assert.deepEqual(await panel.locator('a[href^="#componenti/switch"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/switch', ...['dimensioni', 'base', 'tema', 'etichetta', 'disabled', 'guida'].map(id => '#componenti/switch/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/split-button"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/split-button', ...['base', 'allineamento', 'icona', 'prefisso', 'disabled', 'guida'].map(id => '#componenti/split-button/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/shaker"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/shaker', ...['dimensioni', 'base', 'colore', 'pulsante', 'guida'].map(id => '#componenti/shaker/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/skeleton"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/skeleton', ...['dimensioni', 'contenuto', 'forme', 'statico',
          'guida'].map(id => '#componenti/skeleton/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/foglio"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/foglio', ...['dettaglio', 'filtri', 'nota',
          'guida'].map(id => '#componenti/foglio/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/separatore"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/separatore', ...['orizzontale', 'verticale', 'scheda',
          'guida'].map(id => '#componenti/separatore/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/griglia"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/griglia', ...['guide', 'base', 'unite', 'responsive',
          'unite-responsive', 'colonne', 'righe', 'sovrapposte', 'ritaglio', 'croci', 'tratteggio',
          'pagina', 'guida'].map(id => '#componenti/griglia/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/misura"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/misura', ...['base', 'valore', 'scala', 'intervalli', 'secondario', 'archi', 'spicchio',
          'spicchio-dimensioni', 'spicchio-colori', 'attesa', 'guida'].map(id => '#componenti/misura/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/progress-bar"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/progress-bar', ...['larghezze', 'spessori', 'base', 'massimo', 'soglie', 'colori', 'fasi', 'guida'].map(id => '#componenti/progress-bar/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/feedback"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/feedback', ...['base', 'in-linea', 'select', 'metadati',
          'icone', 'guida'].map(id => '#componenti/feedback/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/action-button"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/action-button', ...['dimensioni', 'varianti', 'copia', 'menu', 'dots-menu', 'chiudi', 'password',
          'contatore', 'cerca', 'calendario', 'orologio', 'comando', 'chevron', 'scorrimento',
          'back-to-top', 'disabled', 'attesa', 'guida'].map(id => '#componenti/action-button/' + id)])
      assert.equal(await panel.locator('a[href="#componenti/back-to-top"]').count(), 0)
      assert.deepEqual(await panel.locator('a[href^="#componenti/navigation-link/"]').evaluateAll(nodes =>
        nodes.map(a => a.hash.split('/').pop())), ['dimensioni', 'varianti', 'icona', 'icone', 'larghezza',
        'menu-verticale', 'menu-orizzontale', 'direzioni', 'disabled', 'guida'])
      assert.deepEqual(await panel.locator('a[href^="#componenti/collapse"]').evaluateAll(nodes =>
        nodes.map(a => a.hash)), ['#componenti/collapse', ...['dimensioni', 'default', 'multiple', 'stati', 'contenuti', 'disabled', 'guida'].map(id => '#componenti/collapse/' + id)])
      assert.deepEqual(await panel.locator('a[href^="#componenti/link/"]').evaluateAll(nodes =>
        nodes.map(a => a.hash.split('/').pop())), ['varianti', 'icone', 'testo', 'nuova-scheda', 'disabled', 'guida'])
      assert.equal(await panel.locator('a[href^="#componenti/button/"]').count(), 9)
      assert.equal(await panel.locator('a[href="#componenti/button/disabled"]').count(), 1)
      assert.equal(await panel.locator('a[href="#componenti/button/stati"]').count(), 0)
      assert.doesNotMatch(await panel.innerText(), /Varianti e stati|Quale controllo usare/)
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().bottom <= innerHeight))
      await field.fill('<img src=x onerror=alert(1)>')
      assert.equal(await links.count(), 0)
      assert.ok(await panel.getByText('Nessun risultato').isVisible())
      assert.equal(await panel.locator('img').count(), 0)
      await field.fill('Button caricamento')
      assert.ok(await field.evaluate(el => !el.matches(':placeholder-shown') && getComputedStyle(el).fontStyle === 'normal'))
      assert.notDeepEqual((await paint(field)).ink, placeholder.ink)
      assert.equal(await links.count(), 1)
      assert.equal(await links.first().innerText(), 'Caricamento')
      await field.fill('Button load')
      assert.equal(await links.count(), 1)
      await page.keyboard.press('Escape')
      assert.ok(await panel.isHidden())
      assert.ok(await focus(open))
      await page.keyboard.press('Control+k')
      assert.ok(await focus(field))
      assert.equal(await field.inputValue(), '')
      await integrated()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await integrated(true)
      await field.fill('button')
      await page.keyboard.press('ArrowDown')
      assert.ok(await focus(links.first()))
      await page.keyboard.press('ArrowDown')
      assert.ok(await focus(links.nth(1)))
      await page.keyboard.press('ArrowUp')
      assert.ok(await focus(links.first()))
      assert.equal(await line(), rest)
      assert.equal(await links.first().evaluate(el => getComputedStyle(el).outlineStyle), 'solid')
      await page.keyboard.press('ArrowUp')
      await integrated(true)
      assert.equal(await field.inputValue(), 'button')
      await page.keyboard.press('ArrowDown')
      assert.ok(await focus(links.first()))
      await page.keyboard.press('Escape')
      await open.click()
      await field.fill('button load')
      if (width < 700) await links.first().tap()
      else await page.keyboard.press('Enter')
      await page.waitForURL('**/#componenti/button/loading')
      assert.ok(await panel.isHidden())
      assert.ok(await focus(page.locator('h2[id="componenti/button/loading"]')))
    }
    for (const request of requests) {
      const url = request.url(), method = request.method(), type = request.resourceType()
      const asset = new URL(url)
      assert.equal(asset.origin, 'http://127.0.0.1:4399')
      assert.equal(method, 'GET')
      if (asset.protocol === 'blob:') {
        // Cursor can still generate frames while earlier responses are being checked.
        const registered = new Set(await page.evaluate(() => window.cursorFrames()))
        await checkCursor(request, registered)
      } else if (assets.includes(url)) assert.ok(type === 'other' || type === 'image')
      else {
        assert.ok(type === 'image' || type === 'font')
        assert.equal(asset.search, '')
        assert.match(asset.pathname, /^\/(?:assets\/cursor-[\w-]+\.svg|brand\/wordmark-(?:ink|paper)\.svg|fonts\/[\w-]+\.ttf)$/)
      }
    }
    console.log(width, 'ricerca, focus, tastiera, navigazione e filtraggio locale OK')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
