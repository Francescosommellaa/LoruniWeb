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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4657, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'scorrimento', 'singola', 'riquadro', 'focus', 'campo', 'mobile', 'combobox', 'toast', 'disabilitate']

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

async function checkKeyboard() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
  await page.goto('http://127.0.0.1:4657/#componenti/modal')
  await page.locator('.modal-guide button[aria-haspopup=dialog]').nth(ids.indexOf('mobile')).tap()
  const panel = page.locator('.loruni-modal[open]')
  const field = panel.getByRole('textbox').last()
  await field.tap()
  // Simulate only the visual viewport shrinking and panning above a mobile keyboard.
  await page.evaluate(() => {
    Object.defineProperties(visualViewport, { height: { value: 300 }, offsetTop: { value: 60 } })
    visualViewport.dispatchEvent(new Event('resize'))
    visualViewport.dispatchEvent(new Event('scroll'))
  })
  const box = await panel.boundingBox()
  assert.ok(box.y >= 60 && box.y + box.height <= 360, 'Pannello sopra la tastiera')
  assert.ok(await field.evaluate(el => {
    const field = el.getBoundingClientRect()
    const body = el.closest('.modal-body').getBoundingClientRect()
    return document.activeElement === el && field.top >= body.top && field.bottom <= body.bottom
  }))
  await panel.getByRole('button', { name: 'Annulla' }).tap()
  await page.close()
}

async function checkLayout(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
  await page.goto('http://127.0.0.1:4657/#componenti/modal')
  await setTheme(page, 'dark')
  await page.evaluate(() => document.fonts.ready)
  const panel = page.locator('.loruni-modal[open]')
  const triggers = page.locator('.modal-guide button[aria-haspopup="dialog"]')
  async function open(i) {
    await triggers.nth(i).click()
    await panel.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  }

  await open(ids.indexOf('mobile'))
  const fieldsVisible = await panel.locator('.text-input input').evaluateAll(fields =>
    fields.length === 2 && fields.every(field => {
      const css = getComputedStyle(field)
      return css.backgroundColor !== getComputedStyle(field.closest('dialog')).backgroundColor ||
        (css.borderColor !== 'rgba(0, 0, 0, 0)' && parseFloat(css.borderWidth) > 0)
    }))
  await panel.getByRole('button', { name: 'Chiudi', exact: true }).click()
  await open(ids.indexOf('toast'))
  await panel.getByText('Mostra notifica').click()
  const toast = panel.locator('.loruni-toast:popover-open')
  await toast.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  const actionVisible = await panel.getByRole('button', { name: 'Fine' }).evaluate(el => {
    const box = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
  })
  await page.keyboard.press('Escape')
  await open(0)
  const stableExit = await panel.evaluate(el => {
    const start = el.offsetHeight
    el.querySelector('.action-close').click()
    const exit = el.getAnimations().find(a => a.transitionProperty === 'opacity')
    if (!exit) return false
    exit.pause()
    exit.currentTime = 90
    const alpha = Number(getComputedStyle(el).opacity)
    return alpha > 0 && alpha < 1 && el.offsetHeight === start
  })
  await page.close()
  assert.deepEqual({ fieldsVisible, actionVisible, stableExit }, { fieldsVisible: true, actionVisible: true, stableExit: true })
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
  await page.goto('http://127.0.0.1:4657/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/modal"]')
  assert.equal(await link.count(), 1, 'Modal nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.modal-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/modal/' + id))
  const panel = page.locator('dialog.loruni-modal[open]')
  const settle = locator => locator.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  const activate = element => touch ? element.tap() : element.press('Enter')
  const focused = element => element.evaluate(el => el === document.activeElement)
  const button = name => panel.getByRole('button', { name, exact: true })
  const locked = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === 'hidden')
  const inside = () => panel.evaluate(el => el.contains(document.activeElement))
  const titles = ['Cambia cocktail', 'Note di degustazione', 'Ghiaccio cristallino', 'Scheda di Luna',
    'Cambia bicchiere', 'Rinomina la lista', 'Modifica la ricetta', 'Scegli un cocktail', 'Prova la notifica', 'Aggiungi alla lista']
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    for (const [i, title] of titles.entries()) {
      const id = ids[i]
      const block = blocks.nth(i)
      const trigger = block.locator('button[aria-haspopup="dialog"]')
      const onlyTrigger = () => trigger.evaluate(el => el.parentElement.children.length === 1 &&
        el.parentElement.innerText === el.innerText && el.checkVisibility({ opacityProperty: true }))
      assert.ok(await onlyTrigger(), title)
      await trigger.scrollIntoViewIfNeeded()
      const y = await page.evaluate(() => scrollY)
      await activate(trigger)
      await panel.waitFor()
      await settle(panel)
      assert.equal(await page.getByRole('dialog', { name: title, exact: true }).count(), 1)
      assert.ok(await panel.evaluate(el => el.matches(':modal.material-modal') &&
        el.checkVisibility({ opacityProperty: true }) && el.scrollWidth <= el.clientWidth &&
        document.documentElement.scrollWidth <= innerWidth))
      assert.ok(await inside())
      assert.ok(await locked())
      const box = await panel.boundingBox()
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height)
      if (width < 768) assert.equal(box.y + box.height, height)
      else assert.ok(Math.abs(box.y + box.height / 2 - height / 2) <= 1)
      if (id === 'base') {
        await page.keyboard.press('Control+k')
        assert.equal(await page.locator(':modal').count(), 1)
        for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab']) {
          await page.keyboard.press(key)
          assert.ok(await inside(), key)
        }
        await activate(button('Annulla'))
        await activate(trigger)
        assert.equal(await panel.locator('.modal-body strong').innerText(), 'Alba')
        await activate(button('Scegli Luna'))
        await activate(trigger)
        assert.equal(await panel.locator('.modal-body strong').innerText(), 'Luna')
        await activate(button('Scegli Alba'))
      } else if (id === 'scorrimento') {
        const heading = panel.getByRole('heading')
        const done = button('Fine')
        const start = await Promise.all([heading.boundingBox(), done.boundingBox()])
        assert.ok(await panel.locator('.modal-body').evaluate(el => {
          el.scrollTop = el.scrollHeight
          return el.scrollTop > 0
        }))
        assert.deepEqual(await Promise.all([heading.boundingBox(), done.boundingBox()]), start)
        await activate(done)
      } else if (id === 'singola') {
        assert.equal(await panel.locator('.modal-actions button').count(), 1)
        await activate(button('Ho capito'))
      } else if (id === 'disabilitate') {
        const save = button('Aggiungi')
        assert.ok(await save.isDisabled())
        const option = panel.getByRole('checkbox')
        if (touch) await option.tap()
        else await option.press('Space')
        assert.ok(await save.isEnabled())
        await activate(save)
      } else if (id === 'riquadro') {
        assert.ok(await panel.locator('.material-base').isVisible())
        if (touch) await page.touchscreen.tap(8, 8)
        else await page.mouse.click(8, 8)
      } else if (id === 'focus') {
        assert.ok(await focused(button('Annulla')))
        await page.keyboard.press('Escape')
      } else if (id === 'campo' || id === 'mobile') {
        const input = panel.getByRole('textbox').first()
        if (id === 'campo') assert.ok(await focused(input))
        else assert.equal(await panel.getByRole('textbox').count(), 2)
        await input.fill('Giardino')
        await activate(button('Salva'))
      } else if (id === 'combobox') {
        const field = panel.getByRole('combobox')
        assert.ok(await focused(field))
        assert.equal(await field.getAttribute('aria-expanded'), 'false')
        await page.keyboard.press('ArrowDown')
        await panel.getByRole('listbox').waitFor()
        await page.keyboard.press('Escape')
        assert.ok(await focused(field))
        assert.equal(await field.getAttribute('aria-expanded'), 'false')
        await field.fill('Lun')
        const luna = panel.getByRole('option', { name: 'Luna' })
        if (touch) await luna.tap()
        else await luna.click()
        await activate(button('Scegli'))
      } else {
        const show = button('Mostra notifica')
        await activate(show)
        await panel.locator('.loruni-toast:popover-open').waitFor()
        assert.ok(await focused(show))
        await page.keyboard.press('Tab')
        assert.ok(await focused(button('Chiudi notifica')))
        await page.keyboard.press('Enter')
        assert.ok(await focused(show))
        await activate(show)
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('.loruni-toast:popover-open').count(), 0)
      }
      assert.equal(await panel.count(), 0, title)
      assert.ok(await focused(trigger), title)
      assert.ok(!await locked())
      assert.equal(await page.evaluate(() => scrollY), y)
      await settle(page.locator('dialog.loruni-modal').nth(i))
      assert.ok(await onlyTrigger(), title)
      if (['base', 'disabilitate', 'focus', 'campo', 'mobile', 'combobox'].includes(id)) {
        if (id === 'focus') {
          await activate(trigger)
          assert.equal(await panel.locator('.modal-body strong').innerText(), 'Calice')
          await activate(button('Usa Tumbler'))
          assert.equal(await panel.count(), 0)
          assert.ok(await focused(trigger) && await onlyTrigger())
          assert.equal(await page.evaluate(() => scrollY), y)
        }
        await activate(trigger)
        await settle(panel)
        const value = id === 'combobox' ? panel.getByRole('combobox') : id === 'campo' || id === 'mobile'
          ? panel.getByRole('textbox').first() : panel.locator('.modal-body strong')
        assert.ok(await value.evaluate(el => el.checkVisibility({ opacityProperty: true }) && el.offsetWidth > 0))
        if (id === 'base') assert.equal(await value.innerText(), 'Alba')
        if (id === 'disabilitate') assert.equal(await value.innerText(), 'Luna aggiunta')
        if (id === 'focus') {
          assert.equal(await value.innerText(), 'Tumbler')
          await activate(button('Usa Calice'))
        } else {
          if (id === 'campo' || id === 'mobile') assert.equal(await value.inputValue(), 'Giardino')
          if (id === 'mobile') assert.equal(await panel.getByRole('textbox').last().inputValue(), 'Rosmarino')
          if (id === 'combobox') assert.equal(await value.inputValue(), 'Luna')
          await activate(button('Annulla'))
        }
        assert.equal(await panel.count(), 0)
        assert.ok(await focused(trigger) && await onlyTrigger())
        assert.equal(await page.evaluate(() => scrollY), y)
        await settle(page.locator('dialog.loruni-modal').nth(i))
      }
    }
    const first = blocks.first().locator('button[aria-haspopup="dialog"]')
    await first.press('Enter')
    await page.waitForFunction(() => {
      const el = document.querySelector('.loruni-modal[open]')
      const opacity = Number(getComputedStyle(el).opacity)
      return opacity > 0 && opacity < 1 && getComputedStyle(el).transform !== 'none'
    })
    await page.keyboard.press('Escape')
    await first.press('Enter')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(await panel.evaluate(el => [el.getAnimations().length, getComputedStyle(el).transform]), [0, 'none'])
    await page.keyboard.press('Escape')
    assert.ok(await focused(first))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Modal\b/)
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
  console.log(width, 'px · Modal, 10 esempi, temi, movimento e codice OK')
}

try {
  await checkKeyboard()
  for (const size of [[390, 844], [320, 640], [1440, 960], [640, 320]]) await checkLayout(...size)
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
