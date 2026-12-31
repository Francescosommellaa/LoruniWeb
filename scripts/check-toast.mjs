import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4588, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'righe', 'jsx', 'link', 'persistente', 'azione', 'annulla', 'successo', 'avviso', 'errore']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/toast-' + randomUUID() + '.tsx'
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
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto('http://127.0.0.1:4588/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/toast"]')
  assert.equal(await link.count(), 1, 'Toast nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.toast-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/toast/' + id))
  const toast = page.locator('.loruni-toast:popover-open')
  const activate = element => touch ? element.tap() : element.press('Enter')
  const focused = element => element.evaluate(el => el === document.activeElement)
  const trigger = i => blocks.nth(i).locator('.example-row button').first()
  const cards = toast.locator('.toast-card:not([inert])')
  const messages = () => cards.locator('.toast-message').allInnerTexts()
  async function settle() {
    await toast.evaluate(el => Promise.all(el.getAnimations({ subtree: true })
      .filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished)))
  }
  async function show(i, count = 1) {
    await trigger(i).evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await activate(trigger(i))
    if (count === 1) await blocks.nth(i).locator('.loruni-toast:popover-open').waitFor()
    assert.equal(await toast.count(), 1)
    assert.equal(await toast.locator('.toast-message').count(), count, 'una carta per ogni apertura')
    await toast.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    if (count > 1) await settle()
    assert.ok(await toast.evaluate(el => {
      const r = el.getBoundingClientRect()
      return el.checkVisibility({ opacityProperty: true }) && r.x >= 0 && r.right <= innerWidth &&
        r.top >= 0 && r.bottom <= innerHeight && el.scrollWidth <= el.clientWidth &&
        getComputedStyle(el).boxShadow !== 'none' && document.documentElement.scrollWidth <= innerWidth
    }))
    if (!touch) assert.ok(await focused(trigger(i)))
    assert.ok((await blocks.nth(i).locator('[role=status][aria-live=polite]').innerText()).trim())
  }
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    for (const [i, id] of ids.entries()) {
      await show(i)
      if (id === 'righe') assert.ok(await toast.locator('.toast-message').evaluate(el =>
        el.offsetHeight > parseFloat(getComputedStyle(el).lineHeight)))
      if (id === 'jsx') assert.equal(await toast.locator('strong').innerText(), 'Luna')
      if (id === 'link') {
        const original = page.url()
        const anchor = toast.getByRole('link')
        await activate(anchor)
        assert.equal(page.url(), original)
        assert.equal(await anchor.getAttribute('data-sample'), 'visited')
      }
      if (id === 'azione' || id === 'annulla') {
        if (!touch) {
          await page.keyboard.press('Tab')
          assert.ok(await focused(toast.getByRole('button').first()))
        }
        const action = toast.getByRole('button', { name: i === 5 ? 'Mostra' : 'Annulla', exact: true })
        if (i === 6) assert.equal(await trigger(i).innerText(), 'Aggiungi Luna')
        await activate(action)
        if (i === 5) {
          await toast.getByText('Bergamotto e salvia', { exact: true }).waitFor()
          await toast.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
          assert.equal(await toast.locator('.toast-message').innerText(), 'Bergamotto e salvia')
          assert.equal(await action.count(), 0)
          if (!touch) assert.ok(await focused(trigger(i)))
          await page.keyboard.press('Escape')
        }
        await toast.waitFor({ state: 'detached' })
        assert.equal(await trigger(i).innerText(), i === 5 ? 'Cerca Luna' : 'Rimuovi Luna')
        assert.ok(await blocks.nth(i).locator('.example-row').evaluate(el =>
          [...el.children].every(node => node.matches('button, .loruni-toast, .toast-announcement'))))
        if (!touch) assert.ok(await focused(trigger(i)))
        continue
      }
      if (i >= 7) {
        assert.equal(await toast.getAttribute('data-variant'), ['success', 'warning', 'error'][i - 7])
        assert.ok(await toast.locator('.toast-icon').isVisible())
      }
      if (id === 'persistente' && theme === 'light' && width === 1440) {
        await page.waitForTimeout(5400)
        assert.ok(await toast.isVisible())
      }
      if (touch) await toast.getByRole('button', { name: 'Chiudi notifica' }).tap()
      else await page.keyboard.press('Escape')
      await toast.waitFor({ state: 'detached' })
    }
    await show(0)
    const first = await toast.locator('.toast-message').boundingBox()
    await show(8, 2)
    const warning = 'Tre ricette importate. Una è già presente.'
    assert.deepEqual(await messages(), [warning, 'Scelta salvata'])
    assert.ok((await cards.last().locator('.toast-message').boundingBox()).y < first.y)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await show(9, 3)
    assert.equal(await toast.evaluate(el => el.getAnimations().length), 0)
    assert.equal(await toast.evaluate(el => el.getAnimations({ subtree: true }).filter(a =>
      a.effect.target.matches('.toast-card, .toast-slot')).length), 0)
    const error = 'Salvataggio non riuscito. Riprova.'
    assert.deepEqual(await messages(), [error, warning, 'Scelta salvata'])
    assert.ok(await cards.evaluateAll(nodes => nodes.length === 3 && nodes.every((card, index) => {
      const box = card.getBoundingClientRect()
      const front = nodes[index - 1]?.getBoundingClientRect()
      const back = nodes[index + 1]?.getBoundingClientRect()
      return card.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
        (!front || (box.top < front.top && box.bottom > front.top && box.width < front.width)) &&
        [...card.querySelectorAll('.toast-message, button, .toast-icon')].every(item => {
          const r = item.getBoundingClientRect()
          return r.width > 0 && r.height > 0 && (!front || r.bottom <= front.top) &&
            (!back || r.top >= back.bottom) &&
            item.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        })
    })), 'bordi sovrapposti, testo e comandi scoperti')
    await activate(cards.nth(1).getByRole('button', { name: 'Chiudi notifica' }))
    assert.deepEqual(await messages(), [error, 'Scelta salvata'])
    if (!touch) assert.ok(await focused(trigger(8)))
    await page.keyboard.press('Escape')
    assert.deepEqual(await messages(), ['Scelta salvata'])
    await show(0, 2)
    assert.deepEqual(await messages(), ['Scelta salvata', 'Scelta salvata'])
    await page.keyboard.press('Escape')
    assert.deepEqual(await messages(), ['Scelta salvata'])
    await page.keyboard.press('Escape')
    await toast.waitFor({ state: 'detached' })
    if (width === 1440 && theme === 'light') {
      await show(0)
      await show(1, 2)
      await toast.hover()
      await page.waitForTimeout(5200)
      assert.ok(await toast.isVisible())
      await page.mouse.move(0, 0)
      await page.waitForTimeout(8300)
      assert.deepEqual(await messages(), [
        'Carta aggiornata. I cocktail senza alcol ora sono raccolti in una sezione dedicata.', 'Scelta salvata',
      ])
      assert.ok(await cards.first().isVisible() && await cards.last().isVisible())
      await cards.last().getByRole('button', { name: 'Chiudi notifica' }).focus()
      await page.keyboard.press('Escape')
      assert.equal(await cards.count(), 1)
      assert.ok(await focused(trigger(0)))
      await page.keyboard.press('Escape')
      await toast.waitFor({ state: 'detached' })
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Toast\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      sources.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
  }
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Toast, 10 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
