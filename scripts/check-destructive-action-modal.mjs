import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4865, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4865/'
const browser = await chromium.launch({ channel: 'chrome' })
const path = 'componenti/destructive-action-modal'
const examples = [
  ['irreversibile', 'Elimina ricetta', 'Luna', 'Ricetta eliminata.'],
  ['reversibile', 'Nascondi cocktail', 'Alba', 'Cocktail nascosto.'],
  ['caricamento', 'Elimina categoria', 'Classici', 'Categoria eliminata.'],
  ['errore', 'Elimina bozza', 'Tramonto', 'Bozza eliminata.'],
]

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/modal-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'), '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const problems = []
  page.on('pageerror', e => problems.push(e.message))
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) problems.push(r.status()) })
  page.on('request', r => {
    if (r.method() !== 'GET' || ['fetch', 'xhr'].includes(r.resourceType())) problems.push(r.resourceType())
  })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#' + path + '"]')
  assert.equal(await link.count(), 1, 'Destructive Action Modal nel catalogo')
  const activate = el => touch ? el.tap() : el.press('Enter')
  const focused = el => el.evaluate(node => document.activeElement === node)
  await activate(link)
  const guide = page.locator('article.component-documentation.destructive-action-modal-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  const blocks = guide.locator('.component-example')
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    [...examples.map(([id]) => id), 'guida'].map(id => path + '/' + id))
  const history = await page.evaluate(() => window.history.length)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const sources = []
    for (const [index, [id, title, phrase, result]] of examples.entries()) {
      const block = blocks.nth(index)
      const trigger = block.getByRole('button', { name: title, exact: true })
      const modal = page.getByRole('dialog', { name: title, exact: true })
      const field = modal.getByRole('textbox', { name: new RegExp(phrase) })
      const confirm = modal.getByRole('button', { name: title, exact: true })
      const cancel = modal.getByRole('button', { name: 'Annulla', exact: true })
      const outside = () => touch ? page.touchscreen.tap(3, 3) : page.mouse.click(3, 3)
      async function open() {
        await activate(trigger)
        await modal.waitFor()
        assert.ok(await focused(field))
        assert.equal(await field.inputValue(), '')
        assert.ok(await confirm.isDisabled())
        assert.ok(await modal.evaluate(d => d.matches(':modal') && d.contains(document.activeElement)))
      }
      async function closed() {
        await page.locator('dialog[open]').waitFor({ state: 'detached' })
        assert.ok(await focused(trigger))
      }
      await open()
      await modal.evaluate(d => Promise.all(d.getAnimations().map(a => a.finished)))
      assert.equal(await field.evaluate(el => el.translate), false)
      assert.equal(await modal.locator('label').evaluate(el => el.translate), false)
      assert.equal(await modal.getByText(/non potrai/i).count(), id === 'reversibile' ? 0 : 1)
      assert.ok(await modal.evaluate(d => d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight &&
        [d, ...d.querySelectorAll('input, button, label, h2, p')].every(el => {
          const r = el.getBoundingClientRect()
          return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && r.width && r.height &&
            r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
        })), title + ' · contenuto visibile e integro')
      if (touch) assert.ok((await cancel.boundingBox()).height >= 48)
      for (const wrong of [phrase.slice(1), phrase.toLowerCase(), phrase + ' ', ' ' + phrase]) {
        await field.fill(wrong)
        assert.ok(await confirm.isDisabled())
        await field.press('Enter')
        assert.ok(await focused(field))
      }
      await field.fill(phrase)
      assert.ok(await confirm.isEnabled())
      await page.keyboard.press('Tab')
      assert.ok(await focused(cancel))
      await page.keyboard.press('Tab')
      assert.ok(await focused(confirm))
      await page.keyboard.press('Escape')
      await closed()
      await open()
      await outside()
      await closed()
      await open()
      await activate(cancel)
      await closed()
      assert.equal(await block.locator('output').innerText(), '')
      await open()
      await field.fill(phrase)
      if (index % 2) await activate(confirm)
      else await field.press('Enter')
      if (id === 'caricamento') {
        assert.ok(await field.evaluate(el => el.readOnly))
        assert.ok(await cancel.isDisabled() && await confirm.isDisabled())
        assert.equal(await confirm.getAttribute('aria-busy'), 'true')
        assert.ok(await confirm.locator('.button-shaker').isVisible())
        await field.press('Enter')
        await page.keyboard.press('Escape')
        await outside()
        assert.ok(await modal.isVisible())
      }
      if (id === 'errore') {
        await modal.getByText('Bozza non eliminata. Riprova.').waitFor()
        assert.ok(await focused(field))
        assert.equal(await field.inputValue(), phrase)
        await field.fill('Tramont')
        assert.ok(await confirm.isDisabled())
        await field.fill(phrase)
        await field.press('Enter')
      }
      await closed()
      assert.equal(await block.locator('output').innerText(), result)
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const source = await block.locator('pre code').innerText()
      assert.ok(source.includes('<DestructiveActionModal') && source.includes(phrase))
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), source)
      sources.push(source)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
    assert.equal(page.url(), base + '#' + path)
    assert.equal(await page.evaluate(() => window.history.length), history)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }

  const first = blocks.first().getByRole('button', { name: 'Elimina ricetta' })
  const dialog = page.getByRole('dialog', { name: 'Elimina ricetta' })
  await first.evaluate(el => el.click())
  const moving = () => dialog.evaluate(d => d.getAnimations().length)
  assert.ok(await moving() > 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await moving(), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await moving(), 0)
  await page.keyboard.press('Escape')
  await page.emulateMedia({ forcedColors: 'active' })
  await activate(first)
  assert.equal(await moving(), 0)
  await page.keyboard.press('Escape')
  await activate(first)
  await page.keyboard.press('Control+k')
  assert.equal(await page.locator('dialog[open]').count(), 1, 'La ricerca non si sovrappone alla conferma')
  assert.ok(await focused(dialog.getByRole('textbox')))
  await page.keyboard.press('Escape')
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(problems, [])
  await page.close()
  console.log(width, 'px · temi, frase esatta, focus, annullamento, attesa, errore, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 640]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
