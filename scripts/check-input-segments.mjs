import { assertKeyboardField, assertPointerField } from './field-focus.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { checkInputAffix } from './disabled-reference.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4796, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4796/'
const browser = await chromium.launch({ channel: 'chrome' })

try {
  for (const [width, height] of [[1440, 960], [768, 900], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) {
      const touch = width < 700
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
        reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      const url = base + '#componenti/input/segmenti'
      await page.goto(url)
      await setTheme(page, theme)
      await page.evaluate(() => document.fonts.ready)
      const group = page.locator('section[aria-labelledby="componenti/input/segmenti"]')
      const prefix = group.getByRole('combobox', { name: 'Prefisso internazionale' })
      const suffix = group.getByRole('combobox', { name: 'Estensione' })
      const tel = group.getByLabel('Telefono', { exact: true })
      const host = group.getByLabel('Sito web', { exact: true })
      const press = target => touch ? target.tap() : target.click()
      assert.equal(await group.locator('input[role=combobox]').count(), 2)
      assert.equal(await prefix.inputValue(), '+39')
      assert.equal(await suffix.inputValue(), '.es')
      const disabledSuffix = page.getByRole('combobox', { name: 'Estensione del dominio' })
      assert.equal(await disabledSuffix.inputValue(), '.es')
      assert.deepEqual(await group.locator('.input-affix').allInnerTexts(), ['https://'])
      assert.ok(await group.locator('.input-affix').evaluate(el => !el.isContentEditable && el.tabIndex < 0))
      page.on('request', r => { if (['document', 'xhr', 'fetch', 'ping'].includes(r.resourceType())) errors.push(r.resourceType()) })
      const protocol = group.locator('.input-affix')
      const ink = field => field.evaluate(el => getComputedStyle(el).color)
      const blocked = page.getByLabel('Dominio web', { exact: true })
      assert.ok(await blocked.isDisabled())
      const blockedProtocol = blocked.locator('..').locator('.input-affix')
      assert.equal(await blockedProtocol.innerText(), 'https://')
      await checkInputAffix(protocol, theme)
      await checkInputAffix(blockedProtocol, theme)
      assert.notEqual(await ink(protocol), await ink(blockedProtocol))
      assert.notEqual(await ink(host), await ink(protocol))
      assert.ok(await protocol.evaluate(el => el.checkVisibility({ opacityProperty: true }) &&
        el.scrollWidth <= el.clientWidth && getComputedStyle(el).cursor.endsWith('not-allowed')))
      assert.ok(await host.evaluate(el => el.ariaDescribedByElements.some(part => part.innerText === 'https://')))
      await press(protocol)
      assert.equal(await group.locator(':popover-open, input:focus').count(), 0)
      assert.ok(await host.isEditable() && await suffix.isEditable())
      for (const [editor, picker] of [[tel, prefix], [host, suffix]]) {
        // Observe both halves in the same frame, including during the entrance.
        const [a, b] = await editor.evaluate((field, choice) =>
          [field, choice].map(el => el.getBoundingClientRect().toJSON()), await picker.elementHandle())
        assert.ok(a.width > b.width && b.width >= 80 && Math.abs(a.y - b.y) < 1 && a.height === b.height)
        assert.ok(Math.min(Math.abs(a.x + a.width - b.x), Math.abs(b.x + b.width - a.x)) <= 1)
        assert.ok(await editor.evaluate(el => {
          const css = getComputedStyle(el)
          const line = el.closest('.input-split')
          const inset = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight) +
            parseFloat(css.borderLeftWidth) + parseFloat(css.borderRightWidth)
          return el.getBoundingClientRect().width - inset > 48 &&
            line.scrollWidth <= line.clientWidth && line.clientWidth === line.parentElement.clientWidth
        }))
      }
      await tel.fill('3331234567')
      await press(prefix)
      await assertPointerField(prefix)
      assert.ok(await prefix.evaluate(el => {
        const css = getComputedStyle(el)
        const editor = el.closest('.input-split').querySelector('.input-control')
        const divider = getComputedStyle(editor, '::after')
        return css.borderInlineEndColor === 'rgba(0, 0, 0, 0)' &&
          css.borderStartEndRadius === '0px' && css.borderEndEndRadius === '0px' &&
          parseFloat(divider.top) >= 8 && parseFloat(divider.bottom) >= 8 &&
          parseFloat(divider.height) > 0 && parseFloat(divider.borderInlineStartWidth) === 1
      }), 'Taglio dritto e divisore corto sul prefisso aperto')
      assert.equal(await prefix.getAttribute('aria-expanded'), 'true')
      await prefix.pressSequentially('fran')
      assert.equal(await prefix.inputValue(), 'fran')
      const france = group.getByRole('option', { name: /Francia.*\+33/ })
      await france.waitFor()
      assert.ok(await france.evaluate(el => {
        const r = el.getBoundingClientRect()
        return r.x >= 0 && r.right <= innerWidth && el.scrollWidth <= el.clientWidth
      }))
      await press(france)
      assert.equal(await prefix.inputValue(), '+33')
      await prefix.fill('44')
      await prefix.press('ArrowDown')
      await prefix.press('Enter')
      assert.equal(await prefix.inputValue(), '+44')
      await prefix.fill('zzz')
      const empty = group.getByRole('listbox', { name: 'Prefisso internazionale' })
        .getByText('Nessun risultato.', { exact: true })
      await empty.waitFor()
      await empty.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
      assert.equal(await empty.evaluate(n => getComputedStyle(n).opacity), '1')
      assert.ok(await empty.evaluate(n => n.checkVisibility({ opacityProperty: true }) && n.clientHeight > 0))
      assert.equal(await prefix.evaluate(el => el.ariaDescribedByElements
        .find(node => node.role === 'status')?.textContent), 'Nessun risultato.')
      await prefix.press('Escape')
      assert.equal(await prefix.inputValue(), '+44')
      assert.equal(await tel.inputValue(), '3331234567')
      const before = await prefix.boundingBox()
      await prefix.fill('355')
      await prefix.press('ArrowDown')
      await prefix.press('Enter')
      assert.equal(await prefix.inputValue(), '+355')
      assert.equal((await prefix.boundingBox()).width, before.width)
      assert.ok(await prefix.evaluate(el => {
        const box = el.getBoundingClientRect()
        const button = el.parentElement.querySelector('button').getBoundingClientRect()
        const css = getComputedStyle(el)
        const canvas = document.createElement('canvas').getContext('2d')
        canvas.font = css.font
        const last = box.left + parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft) +
          canvas.measureText(el.value).width
        return button.width === box.height && button.left > last && button.left - last <= 4 &&
          el.scrollWidth <= el.clientWidth && el.scrollLeft === 0
      }), 'Il prefisso più lungo lascia spazio al cursore e conserva la freccia intera')
      assert.equal(await tel.inputValue(), '3331234567')
      await host.fill('esempio')
      assert.equal(await suffix.inputValue(), '.es')
      assert.equal(await host.inputValue(), 'esempio')
      await press(suffix)
      await assertPointerField(suffix)
      assert.ok(await suffix.evaluate(el => {
        const css = getComputedStyle(el)
        return css.borderInlineStartColor === 'rgba(0, 0, 0, 0)' &&
          css.borderStartStartRadius === '0px' && css.borderEndStartRadius === '0px'
      }), 'Taglio dritto sull’estensione aperta')
      await press(group.getByRole('option', { name: '.com', exact: true }))
      assert.equal(await suffix.inputValue(), '.com')
      await suffix.fill('studio')
      await suffix.press('Enter')
      assert.equal(await suffix.inputValue(), '.studio')
      await suffix.fill('dev')
      await suffix.press('Escape')
      assert.equal(await suffix.inputValue(), '.studio')
      await suffix.fill('.design')
      await suffix.press('Tab')
      assert.equal(await suffix.inputValue(), '.design')
      await page.keyboard.press('Shift+Tab')
      await assertKeyboardField(suffix)
      assert.ok(await suffix.evaluate(n => n.scrollWidth <= n.clientWidth), 'Estensione visibile per intero')
      assert.equal(await host.inputValue(), 'esempio')
      assert.deepEqual(await group.locator('.input-affix').allInnerTexts(), ['https://'])
      assert.equal(await group.locator(':popover-open').count(), 0)
      const off = page.locator('section[aria-labelledby="componenti/input/disabled"] .example-row')
      assert.equal(await off.locator('input:disabled').count(), 8)
      assert.equal(await off.locator(':enabled').count(), 0)
      for (const node of await off.locator('input, button').all()) {
        assert.ok(await node.isDisabled())
        assert.ok(await node.evaluate(el => { el.focus(); return document.activeElement !== el }))
      }
      assert.equal(await off.locator(':popover-open').count(), 0)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.equal(page.url(), url)
      assert.deepEqual(errors, [])
      await page.close()
      console.log(width, theme, 'prefisso, ricerca, estensione libera, geometria e Disabled OK')
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
