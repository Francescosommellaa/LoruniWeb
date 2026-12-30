import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { assertSelected } from './selected-option.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4615, strictPort: true }, logLevel: 'error',
})
const origin = process.argv[3] || 'http://127.0.0.1:4615/'
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height, theme) {
  const touch = width < 700
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  p.setDefaultTimeout(5000)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto(origin + '#componenti/filtri/multipli')
  await p.locator('.filtri-guide .filters-example').first().waitFor()
  await setTheme(p, theme)
  const sample = id => p.locator('[aria-labelledby="componenti/filtri/' + id + '"] .filters-example')
  const demo = sample('multipli')
  const button = (root, name) => root.getByRole('button', { name, exact: true })
  const add = root => button(root, 'Aggiungi filtro')
  const popup = p.locator('.filter-menu:popover-open')
  const input = popup.getByRole('combobox')
  const back = button(popup, 'Torna ai filtri')
  const option = name => popup.getByRole('option', { name, exact: true })
  const press = el => touch ? el.tap() : el.click()
  const focused = el => el.evaluate(n => n === document.activeElement)
  const settle = () => p.waitForTimeout(330)
  const names = () => demo.getByRole('listitem').locator('strong').allTextContents()
  const all = ['Luna', 'Bosco', 'Alba', 'Tramonto']
  const both = 'Gusto · Agrumato, Erbaceo'

  async function search(keyboard, nested) {
    await input.waitFor()
    await settle()
    assert.ok(await focused(input))
    const style = await input.evaluate(n => {
      const s = getComputedStyle(n)
      return [s.outlineStyle, s.outlineWidth, s.outlineOffset]
    })
    if (keyboard) assert.deepEqual(style, ['solid', '2px', '2px'])
    else assert.equal(style[0], 'none')
    if (nested) {
      const a = await back.boundingBox()
      const b = await input.boundingBox()
      assert.equal(a.height, 48)
      assert.equal(a.height, b.height)
      assert.equal(a.y, b.y)
      assert.ok(b.x >= a.x + a.width + 8)
    }
    const box = await popup.boundingBox()
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height)
  }

  const single = add(sample('base'))
  await single.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await settle()
  if (!touch) {
    const glyph = single.locator('.button-glyph')
    const left = async () => (await glyph.boundingBox()).x
    const start = await left()
    await single.hover()
    await settle()
    assert.equal(await left(), start)
    await p.mouse.down()
    assert.equal(await left(), start)
    await p.mouse.up()
  } else await single.tap()
  await search(false, false)
  await press(option('Gusto'))
  await search(false, true)
  await input.press('ArrowDown')
  await search(true, true)
  await press(input)
  await search(false, true)
  await press(back)
  await search(false, false)
  await input.press('Escape')
  assert.ok(await focused(single))

  const trigger = add(demo)
  await trigger.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await settle()
  assert.deepEqual(await names(), all)
  await press(trigger)
  await press(option('Gusto'))
  await search(false, true)
  assert.equal(await p.locator(':popover-open .multiselect input').count(), 1)
  assert.equal(await popup.getByRole('listbox').getAttribute('aria-multiselectable'), 'true')
  await press(option('Agrumato'))
  assert.deepEqual(await names(), ['Luna', 'Alba'])
  await input.fill('erb')
  await press(option('Erbaceo'))
  await search(false, true)
  assert.deepEqual(await names(), ['Luna', 'Bosco', 'Alba'])
  assert.equal(await demo.locator('output').innerText(), '3 cocktail su 4')
  assert.equal(await popup.locator('.multiselect-count').innerText(), '2')
  await press(button(popup, 'Selezionate'))
  assert.equal(await popup.getByRole('option').count(), 2)
  for (const name of ['Agrumato', 'Erbaceo']) {
    assert.equal(await option(name).getAttribute('aria-selected'), 'true')
    await assertSelected(option(name), theme)
  }
  await press(back)
  await press(option('Senza alcol'))
  assert.deepEqual(await names(), ['Alba'])
  const chip = button(demo, both)
  assert.ok(await chip.isVisible())
  await chip.press('Enter')
  await search(true, false)
  await input.press('ArrowDown')
  await input.press('Enter')
  assert.deepEqual(await names(), [])
  assert.ok(await demo.locator('output').filter({ hasText: /Nessun cocktail/ }).isVisible())
  await input.press('Escape')
  const herb = button(demo, 'Gusto · Erbaceo')
  assert.ok(await focused(herb))
  await press(herb)
  await press(option('Erbaceo'))
  assert.equal(await popup.count(), 0)
  assert.ok(await focused(trigger))
  assert.equal(await herb.count(), 0)
  assert.deepEqual(await names(), ['Alba'])
  await press(button(demo, 'Senza alcol'))
  await trigger.press('Enter')
  await input.press('ArrowDown')
  await input.press('Enter')
  await search(true, true)
  await input.press('ArrowDown')
  await input.press('Enter')
  await input.press('ArrowDown')
  await input.press('Enter')
  await input.press('Escape')
  await search(true, false)
  await input.press('Escape')
  assert.ok(await focused(trigger))
  assert.ok(await chip.isVisible())
  await press(chip)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await search(false, false)
  await press(demo.locator('output'))
  assert.equal(await popup.count(), 0)
  await press(button(demo, 'Rimuovi ' + both))
  assert.deepEqual(await names(), all)
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await p.close()
  console.log(width, theme, 'Filtri · altezza, icona, focus, selezione multipla e combinazione OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
