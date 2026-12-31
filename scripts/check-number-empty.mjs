import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { checkGrayText, disabledInk } from './disabled-reference.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4936, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4936/'
const browser = await chromium.launch({ channel: 'chrome' })
after(async () => { await browser.close(); await server?.close() })

async function placeholder(field, expected) {
  assert.equal(await field.inputValue(), '')
  const hint = await field.evaluate(el => {
    const css = getComputedStyle(el, '::placeholder')
    return el.matches(':placeholder-shown') && el.checkVisibility() &&
      css.fontStyle === 'italic' && css.opacity === '1' && el.placeholder.trim()
  })
  assert.ok(hint)
  if (expected) assert.equal(hint, expected)
  const { ink, fill } = await paint(field)
  assert.ok(ratio(ink, fill) >= 4.5)
}

async function error(field, restored) {
  assert.equal(await field.getAttribute('aria-invalid'), 'true')
  assert.ok(await field.evaluate((el, restored) => !el.validity.valid && el.ariaDescribedByElements.some(node =>
    node.matches('.field-status[role=status]') && node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      && (restored ? /ripristinat/i.test(node.innerText) : /Inserisci/.test(node.innerText))), restored))
}

async function erase(field) {
  await field.focus()
  await field.press('Control+a')
  await field.press('Backspace')
  assert.equal(await field.inputValue(), '')
}

for (const [width, height] of [[1440, 940], [390, 844], [320, 740]]) {
  for (const theme of ['light', 'dark']) {
    const touch = width < 700
    function check(title, run) {
      test(width + ' ' + theme + ' · ' + title, async t => {
        const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
          reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
        t.after(() => page.close())
        const errors = []
        page.on('pageerror', e => errors.push(e.message))
        page.setDefaultTimeout(5000)
        await page.goto(base + '#componenti/number-input')
        await setTheme(page, theme)
        const field = name => page.getByRole('spinbutton', { name, exact: true })
        const button = name => page.getByRole('button', { name, exact: true })
        const hit = name => touch ? button(name).tap() : button(name).click()
        await field('Tavoli').waitFor()
        await page.evaluate(() => document.fonts.ready)
        await run({ page, field, button, hit })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
        assert.deepEqual(errors, [])
      })
    }

    check('Obbligatori, zero e modulo', async ({ field, page, hit }) => {
      const price = field('Prezzo')
      const data = () => price.evaluate(el => Object.fromEntries(new FormData(el.form)))
      await price.fill('1,25')
      await price.press('Enter')
      await price.fill('3')
      await hit('Cancella Prezzo')
      await placeholder(price, '0,00')
      await price.press('Tab')
      assert.equal(await price.inputValue(), '1,25 €')
      await error(price, true)
      assert.equal((await data()).prezzo, undefined)
      await hit('Verifica')
      assert.equal(await page.locator('form output').innerText(), '')
      await price.press('Enter')
      assert.equal((await data()).prezzo, '1.25')
      const count = field('Bicchieri')
      await count.fill('0')
      await count.press('Enter')
      await erase(count)
      await count.press('Enter')
      assert.equal(await count.inputValue(), '0')
      await error(count, true)
      await count.press('Escape')
      assert.equal((await data()).bicchieri, '0')
      await erase(count)
      await count.press('3')
      await count.press('Tab')
      assert.equal((await data()).bicchieri, '3')
      await erase(count)
      await count.press('Tab')
      assert.equal(await count.inputValue(), '3')
      await hit('Ripristina')
      assert.deepEqual(await data(), { prezzo: '0.2', bicchieri: '2' })
      assert.equal(await count.getAttribute('aria-invalid'), null)
    })

    check('Contatori e ricetta', async ({ field, button }) => {
      for (const [name, value] of [['Tavoli', '1'], ['Sedie', '6'], ['Vassoi', '4'], ['Dosi da preparare', '2']]) {
        const f = field(name)
        await erase(f)
        await f.press('Tab')
        assert.equal(await f.inputValue(), value, name)
        await error(f, true)
        await f.press('Enter')
        assert.equal(await f.getAttribute('aria-invalid'), null)
      }
      assert.ok(await button('Diminuisci Tavoli').isDisabled())
      assert.ok(await button('Aumenta Vassoi').isDisabled())
      assert.equal(await field('Succo di lime').inputValue(), '40')
    })

    check('Vuoto ammesso o senza valore precedente', async ({ field, hit }) => {
      const table = field('Tavolo')
      await hit('Cancella Tavolo')
      await placeholder(table, 'Es. 4')
      await table.press('Enter')
      await table.blur()
      await placeholder(table, 'Es. 4')
      assert.equal(await table.getAttribute('aria-invalid'), null)
      const bottles = field('Bottiglie')
      await erase(bottles)
      await bottles.press('Tab')
      await placeholder(bottles)
      assert.ok(await bottles.evaluate(el => el.validity.valid))
      const weight = field('Peso netto')
      await placeholder(weight, '0,00')
      await weight.fill('5')
      await erase(weight)
      await weight.press('Enter')
      await placeholder(weight, '0,00')
      await error(weight, false)
      await weight.fill('1,5')
      await weight.press('Enter')
      await hit('Cancella Peso netto')
      await weight.press('Tab')
      assert.equal(await weight.inputValue(), '1,5')
      await error(weight, true)
    })

    check('Entrambi i passi bloccati', async ({ page, field, button }) => {
      const read = field('In sola lettura')
      const original = await paint(read)
      assert.ok(ratio(original.ink, original.fill) >= 4.5)
      assert.ok(!await read.isEditable())
      await read.focus()
      await read.press('Control+a')
      assert.equal(await read.evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd)), '30')
      assert.ok(await read.locator('..').getByText('ml', { exact: true }).isVisible())
      const count = field('Sedie')
      await count.fill('-')
      await count.press('Enter')
      for (const name of ['In sola lettura', 'Sedie']) {
        for (const direction of ['Diminuisci ', 'Aumenta ']) {
          const step = button(direction + name)
          assert.ok(await step.isDisabled())
          const icon = step.locator('svg')
          const muted = await paint(icon)
          assert.deepEqual(muted.ink, disabledInk(theme))
          assert.ok(ratio(muted.ink, (await paint(button(direction + 'Bottiglie').locator('svg'))).ink) >= 3)
          if (name === 'Sedie') assert.deepEqual(muted.fill, theme === 'dark' ? [37, 37, 41] : [246, 246, 246])
          else assert.equal(await step.locator('.elastic-indicator').evaluate(el =>
            getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
          await step.evaluate(el => { el.focus(); el.click() })
          assert.ok(await step.evaluate(el => document.activeElement !== el))
          await page.emulateMedia({ forcedColors: 'active' })
          await checkGrayText(icon)
          await page.emulateMedia({ forcedColors: 'none' })
        }
      }
      assert.equal(await read.inputValue(), '30')
      assert.deepEqual(await paint(read), original)
      assert.equal(await count.inputValue(), '-')
      await count.press('Escape')
      assert.ok(await button('Aumenta Sedie').isEnabled() && await button('Diminuisci Sedie').isEnabled())
    })
  }
}
