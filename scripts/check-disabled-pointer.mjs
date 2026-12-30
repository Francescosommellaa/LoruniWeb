import { fieldGuide, setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4287, strictPort: true }, logLevel: 'error',
})
const page = await browser.newPage({ viewport: { width: 1440, height: 940 } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.setDefaultTimeout(5000)

async function press(target, field) {
  const appearance = () => field.evaluate(el => {
    const style = getComputedStyle(el)
    return [style.borderColor, style.outline, el.matches(':focus'), el.getAttribute('aria-expanded')]
  })
  const gesture = () => page.evaluate(() => {
    const style = getComputedStyle([...document.querySelectorAll(':hover')].at(-1))
    return [style.getPropertyValue('--gesture').trim(), style.cursor]
  })
  await page.mouse.move(1, 1)
  const before = await appearance()
  await target.hover()
  await page.waitForTimeout(210)
  const hover = await gesture()
  await page.mouse.down()
  const down = await gesture()
  const held = await appearance()
  await page.mouse.up()
  assert.equal(before[2], false)
  assert.deepEqual(held, before)
  assert.deepEqual(await appearance(), before)
  assert.equal(hover[0], 'disabled')
  assert.match(hover[1], /cursor-disabled-.*12 12, not-allowed/)
  assert.deepEqual(down, hover)
  assert.deepEqual(await gesture(), hover)
}

try {
  for (const [route, label] of [['multiselect', 'Guarnizioni'], ['combobox', 'Guarnizione'],
    ['select', 'Lingua'], ['text-input', 'Disabilitato'], ['textarea', 'Disabilitato']]) {
    await page.goto('http://127.0.0.1:4287/#componenti/' + route)
    for (const surface of ['chiaro', 'scuro']) {
      await setTheme(page, surface)
      const area = route === 'text-input' ? page.locator('.input-guide')
        : fieldGuide(page, surface)
      const field = area.getByRole(['text-input', 'textarea'].includes(route) ? 'textbox' : 'combobox', { name: label, exact: true })
      await field.waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
      assert.ok(await field.isDisabled())
      await press(field, field)
      await press(area.locator('label').filter({ hasText: new RegExp('^' + label + '$') }), field)
      if (route === 'combobox' || route === 'multiselect') {
        await press(area.getByRole('button', { name: 'Apri ' + label }), field)
      }
      console.log(route, surface, 'OK')
    }
  }
  for (const route of ['checkbox', 'radio-button', 'switch', 'number-input', 'date-picker', 'time-picker',
    'file-upload', 'button', 'slider', 'range-slider']) {
    await page.goto('http://127.0.0.1:4287/#componenti/' + route)
    await page.locator(route === 'button' ? '.button-disabled' : route === 'switch' ? '.switch-guide' : '.disabled-comparison').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      const root = route === 'button' ? '.button-disabled' : '.disabled-pair'
      const area = route === 'switch'
        ? page.locator('.switch-guide [data-surface=' + theme + '][data-example=disabled]')
        : page.locator(root + '[data-surface=' + theme + '] [data-example=disabled]')
      const targets = area.locator(route === 'switch' ? 'label:visible:has(input:disabled)'
        : 'label:visible, button:visible, .range-hit, .slider-axis > input')
      if (route === 'button') assert.equal(await targets.count(), 4)
      if (route === 'switch') {
        assert.equal(await targets.count(), 3)
        assert.equal(await targets.getByRole('switch').count(), 2)
        assert.equal(await targets.getByRole('radio').count(), 1)
      }
      assert.ok(await targets.count() > 0, route)
      for (const target of await targets.all()) {
        const control = await target.evaluateHandle(el => el.control || el.querySelector('input') || el)
        assert.ok(await control.evaluate(el => el.matches(':disabled')), route)
        await press(target, control)
        await control.dispose()
      }
      console.log(route, theme, 'OK')
    }
  }
  await page.goto('http://127.0.0.1:4287/#componenti/cursor')
  const disabled = page.locator('[data-preview="disabled"] button:disabled')
  await disabled.waitFor()
  await press(disabled, disabled)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
