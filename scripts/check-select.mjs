import { fieldGuide, freshExample, setTheme } from './studio-theme.mjs'
import { assertSelected } from './selected-option.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4272, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4272/'
const paint = el => {
  const s = getComputedStyle(el)
  return [s.backgroundColor, s.color, s.borderRadius, s.font, s.boxShadow, s.transition]
}

function contrast(foreground, background) {
  function luminance(rgb) {
    const linear = rgb.match(/\d+/g).slice(0, 3).map(n => Number(n) / 255)
      .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
  }
  const [lo, hi] = [foreground, background].map(luminance).sort((a, b) => a - b)
  return (hi + 0.05) / (lo + 0.05)
}

async function waitForEntry(page) {
  await page.locator('article').evaluate(el => Promise.all(el.getAnimations()
    .filter(animation => animation.animationName === 'enter').map(animation => animation.finished)))
}

async function checkFold() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' })
  await page.goto(url + '#componenti/select')
  const field = page.getByRole('combobox', { name: 'Fascia oraria' }).first()
  await field.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await waitForEntry(page)
  await field.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
  const menu = page.locator('.select-menu[id="' + await field.getAttribute('aria-controls') + '"]')
  async function frame(index) {
    const fold = await menu.evaluate((el, i) => {
      const animation = el.getAnimations().find(a => a.transitionProperty === 'transform')
      const transform = animation.effect.getKeyframes().at(i).transform
      return [el.offsetWidth, animation.effect.getTiming().duration, transform]
    }, index)
    const width = (await field.boundingBox()).width
    assert.ok(fold[0] > width)
    assert.equal(fold[1], 270)
    assert.match(fold[2], /^translateY\(8px\) scale\(/)
    assert.ok(Math.abs(parseFloat(fold[2].split('scale(')[1]) * fold[0] - width) < 1, fold[2])
  }
  await field.click()
  await frame(0)
  await page.waitForTimeout(320)
  await page.keyboard.press('Escape')
  await frame(-1)
  await field.click()
  await page.waitForTimeout(320)
  assert.ok(await menu.evaluate(el => el.matches(':popover-open') && getComputedStyle(el).transform === 'none'))
  await page.close()
}

async function check(width, height) {
  const touch = width < 700
  const reduce = width === 320
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: reduce ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const press = key => page.keyboard.press(key)
  const click = node => touch ? node.tap() : node.click()
  const settle = () => page.waitForTimeout(320)
  await page.goto(url + '#componenti')
  await page.locator('main a').first().waitFor()
  const link = page.getByRole('link', { name: 'Select', exact: true })
  assert.ok(await link.isVisible(), 'Select presente nell’indice')
  await click(link)
  await page.getByRole('heading', { name: 'Select', exact: true }).waitFor()
  for (const name of ['Fondo chiaro', 'Fondo scuro']) {
    if (/scuro|dark/.test(name)) await freshExample(page)
    await setTheme(page, name)
    const dark = /scuro|dark/.test(name)
    await click(page.locator('.switcher button'))
    await settle()
    const reference = page.locator('#destinations')
    const surface = await reference.evaluate(paint)
    const current = await reference.locator('[aria-current]').evaluate(paint)
    assert.equal(surface[2], '16px')
    assert.equal(surface[4], 'rgba(29, 29, 33, 0.18) 0px 12px 32px 0px')
    assert.equal(surface[0], dark ? 'rgb(29, 29, 33)' : 'rgb(250, 250, 250)')
    await assertSelected(reference.locator('[aria-current]'), name)
    const ink = dark ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)'
    assert.equal(current[0], ink)
    assert.equal(current[1], surface[0])
    assert.equal(current[2], '8px')
    assert.ok(contrast(current[1], current[0]) >= 4.5)
    if (!reduce) {
      assert.equal(surface[5], 'transform 0.27s ease-in-out')
      assert.equal(current[5], 'opacity 0.145s ease-in-out 0.065s')
    }
    await press('Escape')
    await settle()
    const panel = fieldGuide(page, name)
    const field = label => panel.getByRole('combobox', { name: label, exact: true })
    const menu = panel.getByRole('listbox')
    const row = label => menu.getByRole('option', { name: label, exact: true })
    const role = field('Ruolo')
    assert.ok(await role.evaluate(el => el.tagName === 'BUTTON' && !el.isContentEditable))
    assert.equal(await role.locator('.lucide-search').count(), 0)
    assert.equal(await field('Aliquota IVA').innerText(), '10%')
    assert.ok((await field('Aliquota IVA').boundingBox()).width < (await role.boundingBox()).width)
    for (const [label, h, r] of [['Aliquota IVA', 32, 8], ['Turno', 40, 12], ['Ruolo', 48, 12], ['Fascia oraria', 56, 16]]) {
      const box = field(label)
      assert.deepEqual(await box.evaluate(el => [el.offsetHeight, parseFloat(getComputedStyle(el).borderRadius)]), [h, r])
    }
    await role.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const before = await role.boundingBox()
    await click(role)
    await settle()
    assert.equal(await role.getAttribute('aria-expanded'), 'true')
    assert.deepEqual(await role.boundingBox(), before)
    assert.deepEqual(await menu.evaluate(paint), surface)
    assert.equal(await menu.getByRole('group').count(), 2)
    assert.equal(await menu.locator('a, input, button').count(), 0)
    assert.ok((await menu.boundingBox()).width >= before.width)
    assert.equal(await row('Responsabile').getAttribute('aria-disabled'), 'true')
    await row('Responsabile').evaluate(el => el.click())
    assert.equal(await role.getAttribute('aria-expanded'), 'true')
    await click(row('Barista'))
    await settle()
    assert.equal(await role.innerText(), 'Barista')
    assert.equal(await role.getAttribute('aria-expanded'), 'false')
    assert.deepEqual(await role.boundingBox(), before)
    const value = () => panel.locator('form').evaluate(form => new FormData(form).get('ruolo'))
    assert.equal(await value(), 'barista')
    await click(role)
    await settle()
    const selected = row('Barista')
    assert.deepEqual(await selected.evaluate(paint), current)
    assert.ok(contrast(ink, surface[0]) >= 4.5)
    await assertSelected(selected, name)
    assert.ok((await selected.boundingBox()).height >= 48)
    if (!touch) {
      await selected.hover()
      const highlight = menu.locator('.select-highlight')
      assert.deepEqual(await highlight.boundingBox(), await selected.boundingBox())
      const hover = (await highlight.evaluate(paint))[0]
      assert.equal(hover, dark ? 'rgb(69, 69, 72)' : 'rgb(242, 242, 242)')
      await assertSelected(selected, name)
      assert.ok(contrast(ink, hover) >= 4.5)
      await page.mouse.down()
      const active = await selected.evaluate(paint)
      assert.notEqual(active[0], dark ? 'rgb(69, 69, 72)' : 'rgb(242, 242, 242)')
      await assertSelected(selected, name, true)
      assert.equal(active[1], surface[0])
      assert.ok(contrast(active[1], active[0]) >= 4.5)
      await page.mouse.move(1, 1)
      await page.mouse.up()
    }
    await press('ArrowDown')
    assert.equal(await selected.getAttribute('aria-selected'), 'true')
    await assertSelected(selected, name)
    assert.equal(await role.getAttribute('aria-activedescendant'), await row('Sala').getAttribute('id'))
    assert.ok(await row('Sala').evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) >= 2))
    await press('Escape')
    assert.ok(await role.evaluate(el => el === document.activeElement))
    assert.equal(await value(), 'barista')
    await press('Space')
    const allRoles = await menu.getByRole('option').allInnerTexts()
    await press('s')
    assert.deepEqual(await menu.getByRole('option').allInnerTexts(), allRoles)
    await press('Enter')
    assert.equal(await value(), 'sala')
    await press('Tab')
    const clear = panel.getByRole('button', { name: 'Cancella Ruolo' })
    assert.ok(await clear.evaluate(el => el === document.activeElement))
    await press('Enter')
    assert.equal(await value(), '')
    assert.equal(await role.getAttribute('aria-required'), 'true')
    assert.equal(await panel.locator('form').evaluate(form => form.reportValidity()), false)
    await panel.getByText('Scegli un ruolo.', { exact: true }).waitFor()
    assert.equal(await role.getAttribute('aria-invalid'), 'true')
    assert.ok(await role.evaluate(el => el.getAttribute('aria-describedby').split(' ').every(id => document.getElementById(id)?.innerText)))
    await press('ArrowDown')
    await press('Space')
    assert.equal(await value(), 'barista')
    assert.equal(await panel.locator('form').evaluate(form => form.checkValidity()), true)
    await click(panel.getByRole('button', { name: 'Ripristina' }))
    assert.equal(await value(), '')
    assert.equal(await role.innerText(), 'Scegli un ruolo')
    const shift = field('Turno')
    await click(shift)
    assert.equal(await shift.getAttribute('aria-invalid'), 'true')
    await press('End')
    await press('Enter')
    assert.equal(await shift.getAttribute('aria-invalid'), null)
    assert.ok(await field('Lingua').isDisabled())
    assert.equal(await field('Sede').getAttribute('aria-busy'), 'true')
    assert.ok(await field('Sede').isDisabled())
    await field('Sede').evaluate(n => n.click())
    assert.equal(await field('Sede').getAttribute('aria-expanded'), 'false')
    assert.equal(await menu.getByRole('option').count(), 0)
    await press('Tab')
    await settle()
    assert.equal(await menu.count(), 0)
    await click(panel.getByRole('button', { name: 'Mostra le opzioni' }))
    assert.equal(await field('Sede').getAttribute('aria-busy'), null)
    assert.ok(await field('Sede').isEnabled())
    await click(field('Sede'))
    await press('Home')
    await press('Enter')
    assert.equal(await field('Sede').innerText(), 'Centro')
    await click(field('Reparto'))
    await settle()
    assert.ok(await menu.getByText('Nessun reparto disponibile.').isVisible())
    await click(panel.locator('h2').first())
    await settle()
    assert.equal(await menu.count(), 0)
    const long = field('Fascia oraria')
    await long.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
    await click(long)
    await settle()
    const rect = await menu.boundingBox()
    assert.ok(rect.y >= 0 && rect.x >= 0 && rect.x + rect.width <= width)
    assert.ok(rect.y + rect.height < (await long.boundingBox()).y)
    await press('End')
    assert.ok(await menu.evaluate(el => el.scrollTop > 0 && el.scrollWidth <= el.clientWidth))
    await press('Home')
    await press('ArrowDown')
    await press('Enter')
    await click(long)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await menu.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    await press('Escape')
    await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' })
    await waitForEntry(page)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Select OK sui due fondi')
}

try {
  await checkFold()
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
