import { disabledReference, checkDisabledText, checkGrayText, disabledInk } from './disabled-reference.mjs'
import { buttonReference } from './button-reference.mjs'
import { fieldGuide, setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { assertDisabledAction, distinguish, paint, ratio } from './disabled-contrast.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4326, strictPort: true }, logLevel: 'error',
})

const comparisons = {
  button: 4, 'text-input': 8, textarea: 1, 'number-input': 2, select: 1, combobox: 1,
  multiselect: 1, 'date-picker': 2, 'time-picker': 2, checkbox: 3, 'radio-button': 2,
  switch: 2, slider: 1, 'range-slider': 2, 'file-upload': 3,
}

// The available icon uses difference blending in dark mode. Sample the painted stroke.
async function switchIconInk(icon, background) {
  await icon.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const png = await icon.screenshot()
  return icon.evaluate(async (_, { bytes, background }) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
    const { width, height } = bitmap
    const ctx = new OffscreenCanvas(width, height).getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    const { data } = ctx.getImageData(0, 0, width, height)
    let stroke = 0
    for (let i = 4; i < data.length; i += 4) {
      if (Math.abs(data[i] - background) > Math.abs(data[stroke] - background)) stroke = i
    }
    return [...data.slice(stroke, stroke + 3)]
  }, { bytes: [...png], background: background[0] })
}

async function compare(page, route, touch, palette, labs, withIcon = false) {
  const selector = 'input:not([type=hidden], [type=file]), textarea, .select-trigger, .loruni-button'
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const root = route === 'button' ? '.button-variants'
      : route === 'text-input' ? '.input-guide .example-row:has(input:disabled)' : '.disabled-pair'
    const pair = page.locator(root + '[data-surface=' + theme + ']')
    // Compare the two live groups without icons and the two isolated groups with arrows.
    const reference = withIcon ? await buttonReference(page, theme) : null
    const disabled = route === 'button' ? page.locator('.button-disabled[data-surface=' + theme + ']') : pair
    let on
    if (route === 'switch') on = page.locator('.switch-guide [data-surface=' + theme + '][data-example=available]')
    else if (route === 'button') on = (reference ?? pair).locator('[data-example=available]')
    else {
      assert.equal(await pair.locator('[data-example=available], input:enabled, textarea:enabled, button:enabled').count(), 0, route)
      assert.equal(await page.getByText('Disponibile e Disabled', { exact: true }).count(), 0)
      on = labs[theme].locator('[data-field="' + route + '"]')
    }
    const off = route === 'switch'
      ? page.locator('.switch-guide [data-surface=' + theme + '][data-example=disabled] > .switch-stack')
      : (reference ?? disabled).locator('[data-example=disabled]')
    const controls = off.locator(selector)
    const name = route + ' ' + theme
    assert.equal(await controls.count(), comparisons[route], name)
    const content = el => [el.innerText, ...Array.from(el.querySelectorAll('input, textarea'),
      n => [n.value, n.checked, n.indeterminate, n.placeholder])]
    const compareContent = async () => {
      if (route !== 'button') return assert.deepEqual(await off.evaluate(content), await on.evaluate(content), name)
      const read = nodes => nodes.map(n => [n.dataset.variant, n.innerText, n.dataset.size, n.querySelectorAll('svg').length])
      const available = await on.locator(selector).evaluateAll(read)
      assert.deepEqual(available.map(item => item[0]), ['primary', 'secondary', 'outline', 'ghost'])
      assert.ok(available.every(item => item[3] === Number(withIcon)), name)
      assert.deepEqual(await controls.evaluateAll(read), available, name)
    }
    await compareContent()
    assert.equal(await off.locator('svg').count(), await on.locator('svg').count(), name)
    const snapshot = el => Array.from(el.querySelectorAll('*'), n => {
      const css = getComputedStyle(n)
      return [css.color, css.backgroundColor, css.borderColor, css.boxShadow, css.scale, css.rotate,
        css.translate, css.outline, css.opacity, n.value, n.checked, n.matches(':focus'), n.getAttribute('aria-expanded')]
    })
    for (const [i, field] of (await controls.all()).entries()) {
      const normal = on.locator(selector).nth(i)
      assert.ok(await normal.isEnabled() && await field.isDisabled(), name)
      const size = el => [el.offsetWidth, el.offsetHeight]
      assert.deepEqual(await field.evaluate(size), await normal.evaluate(size), name)
      assert.equal(await field.evaluate(el => getComputedStyle(el).opacity), '1')
      assert.ok(await field.evaluate(el => {
        for (let part = el; part && !part.hasAttribute('data-example'); part = part.parentElement) {
          const css = getComputedStyle(part)
          if (css.opacity !== '1' || css.filter !== 'none') return false
        }
        return true
      }), name + ' · opacità o filtro di gruppo')
      const variant = await field.getAttribute('data-variant')
      if (variant || await field.evaluate(el => el.matches('textarea, .select-trigger, .text-input input'))) {
        const colors = await distinguish(field, normal, variant || name)
        const { ink } = colors
        if (!variant) {
          if (route === 'text-input') palette[theme] ??= colors
          assert.deepEqual(colors, palette[theme], name + ' · confronto diretto con Input')
        }
        for (const icon of await field.locator('svg').all()) assert.deepEqual((await paint(icon)).ink, ink, name)
      }
      if (route === 'radio-button' && await field.isChecked()) {
        const core = field.locator('..').locator('.radio-core')
        assert.ok(ratio((await paint(core)).fill, (await paint(field)).fill) >= 4.5)
      }
      await field.evaluate(el => { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'instant' }) })
      assert.ok(!await field.evaluate(el => el.matches(':focus')), name)
      const box = await field.boundingBox()
      const x = box.x + box.width / 2, y = box.y + box.height / 2
      const groups = route === 'button' ? await off.all() : [off]
      const appearance = () => Promise.all(groups.map(group => group.evaluate(snapshot)))
      const before = await appearance()
      const target = field.page()
      if (touch) await target.touchscreen.tap(x, y)
      else {
        await target.mouse.move(x, y)
        await target.mouse.down()
        await target.waitForTimeout(170)
        assert.deepEqual(await appearance(), before, name)
        await target.mouse.up()
        await target.mouse.move(1, 1)
      }
      assert.deepEqual(await appearance(), before, name)
      for (const group of groups) assert.equal(await group.evaluate(el => el.getAnimations({ subtree: true }).length), 0, name)
    }
    if (route === 'file-upload') {
      assert.equal(await pair.locator('.upload-trigger').count(), 3)
      assert.equal(await off.locator('.upload-count').count(), 3)
      assert.equal(await off.locator('.upload-alternative').count(), 1)
      const drop = off.locator('[data-upload=deposito] .upload-trigger')
      assert.ok(await drop.evaluate(el => {
        const css = getComputedStyle(el)
        return css.borderStyle === 'dashed' && css.borderColor === css.color
      }), name + ' · bordo Deposito')
    }
    const outer = '.field-label, legend, .textarea-count, .slider-value, .field-hint'
    const labels = off.locator(outer)
    assert.equal(await labels.count(), await on.locator(outer).count(), name)
    for (const [i, part] of (await labels.all()).entries()) {
      await checkDisabledText(part, on.locator(outer).nth(i), theme)
    }
    if (route !== 'button') {
      await page.emulateMedia({ forcedColors: 'active' })
      await checkGrayText(labels)
      if (['select', 'textarea', 'combobox', 'multiselect', 'date-picker', 'time-picker'].includes(route)) {
        await checkGrayText(off.locator('textarea, input:not([type=hidden]), .select-trigger, .select-value, .multiselect-count, svg').filter({ visible: true }))
      }
      if (route === 'file-upload') await checkGrayText(off.locator('.upload-trigger, .upload-count, .upload-alternative, svg'))
      if (route === 'number-input') await checkGrayText(off.locator('input, .input-affix, .number-step svg'))
      await page.emulateMedia({ forcedColors: 'none' })
    }
    const parts = '.input-affix, .text-input-start svg, .text-input-end svg, .multiselect-count, .number-step svg, .upload-count, .upload-alternative'
    if (route === 'text-input') {
      const clear = off.locator('button.text-input-clear')
      assert.equal(await clear.count(), 1)
      assert.ok(await clear.isDisabled() && await clear.isHidden(), name + ' · Cancella non disponibile')
      assert.equal(await clear.locator('svg.action-cross').count(), 1)
      assert.equal(await off.locator('.input-affix').count(), 2)
      assert.equal(await off.locator('.text-input-start svg').count(), 1)
    }
    for (const icon of await off.locator(parts).all()) {
      if (route === 'text-input' && await icon.evaluate(el => el.matches('button.text-input-clear svg.action-cross'))) {
        assert.ok(await icon.isHidden(), name + ' · croce nascosta')
        continue
      }
      assert.deepEqual((await paint(icon)).ink, palette[theme].ink, name + ' · icona o contatore')
    }
    if (route === 'number-input') {
      const buttons = off.locator('.number-row > .number-step .elastic-indicator')
      assert.equal(await buttons.count(), 2)
      for (const button of await buttons.all()) {
        assert.deepEqual((await paint(button)).fill, theme === 'dark' ? [37, 37, 41] : [246, 246, 246])
      }
    }
    for (const step of await off.locator('.number-editor .number-step .elastic-indicator').all()) {
      assert.equal(await step.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
    }
    await compareContent()
    assert.equal(await page.locator(':popover-open').count(), 0, name)
    if (reference) {
      assert.equal(await reference.locator(':popover-open').count(), 0, name)
      await reference.close()
    }
  }
  console.log(route, '· confronto su chiaro e scuro', page.viewportSize().width)
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const visit = async route => {
    await page.goto('http://127.0.0.1:4326/#componenti/' + route)
    await page.locator('article').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(330)
    await page.mouse.move(1, 1)
  }

  await visit('button')
  for (const variant of ['ghost', 'outline']) {
    const sample = page.locator(':is(.button-disabled [data-example=disabled], .button-variants [data-example=available]) [data-variant="' + variant + '"]')
    await distinguish(sample.and(page.locator(':disabled')), sample.and(page.locator('[data-example=available] button')), variant)
  }
  const palette = {}
  const labs = {}
  for (const theme of ['light', 'dark']) labs[theme] = await disabledReference(page, theme, errors)
  await page.bringToFront()
  for (const route of Object.keys(comparisons)) {
    await visit(route)
    await compare(page, route, touch, palette, labs)
    if (route === 'button') await compare(page, route, touch, palette, labs, true)
  }
  for (const lab of Object.values(labs)) await lab.close()
  await visit('checkbox')
  const tracks = {
    chiaro: { fill: [189, 189, 190], disk: [69, 69, 72], label: disabledInk('light'), minimum: 1.60 },
    scuro: { fill: [87, 87, 90], disk: [211, 211, 211], label: disabledInk('dark'), minimum: 2.30 },
  }
  for (const surface of ['chiaro', 'scuro']) {
    await setTheme(page, surface)
    const area = fieldGuide(page, surface)
    const box = name => area.getByRole('checkbox', { name, exact: true })
    for (const [name, available, mark] of [
      ['Non disponibile', 'Arancia'],
      ['Limone', 'Menta', 0],
      ['Selezione parziale bloccata', 'Tutte le guarnizioni', 1],
    ]) {
      const off = box(name)
      const square = off.locator('..')
      assert.ok(await off.isDisabled())
      assert.equal(await square.evaluate(el => getComputedStyle(el).opacity), '1', name)
      const { fill } = await paint(off)
      assert.ok(ratio(fill, (await paint(box(available))).fill) >= 1.25, name + ' · fondo ' + surface)
      await checkDisabledText(off.locator('xpath=ancestor::label'), box(available).locator('xpath=ancestor::label'), surface)
      if (mark !== undefined) {
        const glyph = square.locator('svg').nth(mark)
        assert.equal(await glyph.evaluate(el => getComputedStyle(el).opacity), '1')
        assert.ok(ratio((await paint(glyph)).ink, fill) >= 4.5, name + ' · segno')
      }
    }
  }
  await visit('switch')
  for (const surface of ['chiaro', 'scuro']) {
    await setTheme(page, surface)
    const toggle = (group, name) => page.locator('.switch-guide [data-example=' + group + ']')
      .getByRole('switch', { name, exact: true })
    const partial = page.locator('.switch-guide [data-example=disabled]').getByRole('radiogroup')
    const blocked = partial.locator('input:disabled + svg')
    const available = partial.locator('input:enabled:not(:checked) + svg')
    const example = page.locator('.switch-guide [aria-labelledby="componenti/switch/tema"]').getByRole('radiogroup')
    const sun = example.getByRole('radio', { name: 'Chiaro', exact: true })
    assert.ok(await sun.isEnabled() && !await sun.isChecked())
    const muted = await paint(blocked)
    const pale = [216, 216, 217]
    const deep = [29, 29, 33]
    const paper = (await paint(page.locator('body'))).fill
    const activeInk = await switchIconInk(sun.locator('+ svg'), paper)
    const blockedInk = await switchIconInk(blocked, paper)
    const contrast = ratio(activeInk, blockedInk)
    console.log(width, 'Switch · sole', surface, activeInk, blockedInk, contrast.toFixed(2))
    assert.deepEqual(muted.ink, surface === 'chiaro' ? [189, 189, 190] : [69, 69, 72])
    assert.deepEqual(blockedInk, muted.ink)
    assert.ok(contrast >= 3, 'Switch · icona disponibile e bloccata')
    assert.notDeepEqual(muted.ink, (await paint(available)).ink)
    assert.deepEqual(muted.fill, (await paint(available)).fill)
    assert.deepEqual(paper, surface === 'chiaro' ? [250, 250, 250] : deep)
    assert.deepEqual(muted.fill, paper)
    for (const group of [page.locator('header').getByRole('radiogroup'), example, partial]) {
      assert.deepEqual((await paint(group)).fill, paper, 'Switch · fondo delle tre scelte')
    }
    const reference = surface === 'chiaro'
      ? { ...tracks.chiaro, fill: [169, 169, 171], disk: [59, 59, 62] }
      : tracks.scuro
    for (const name of ['Suono di conferma', 'Vibrazione al tocco']) {
      const field = toggle('disabled', name)
      const track = field.locator('..')
      const label = field.locator('xpath=ancestor::label')
      const disk = track.locator('.switch-thumb')
      const line = disk.locator('span')
      assert.ok(await field.isDisabled())
      const sample = async () => ({
        fill: (await paint(field)).fill,
        border: (await paint(field)).border,
        disk: (await paint(disk)).fill,
        line: (await paint(line)).fill,
        label: (await paint(label)).ink,
        scale: await track.evaluate(el => el.getBoundingClientRect().width / el.offsetWidth),
      })
      const state = await sample()
      const enabled = toggle('available', name)
      const normal = (await paint(enabled)).fill
      const on = surface === 'scuro' ? pale : deep
      assert.deepEqual(normal, await enabled.isChecked() ? on : paper)
      const background = ratio(state.fill, normal)
      const mark = ratio(state.disk, state.line)
      console.log(width, name, surface, 'fondo', background.toFixed(2), 'tratto', mark.toFixed(2))
      assert.ok(background >= reference.minimum, name + ' · fondo ' + surface)
      assert.ok(mark >= 4.5 && ratio(state.fill, state.disk) >= 4.5, name + ' · cursore e tratto')
      await checkDisabledText(label, enabled.locator('xpath=ancestor::label'), surface)
      assert.deepEqual(state, { fill: reference.fill, border: reference.fill, disk: reference.disk,
        line: reference.fill, label: reference.label, scale: 1 })
      if (!touch) {
        await label.hover()
        await page.mouse.down()
        await page.waitForTimeout(210)
        assert.deepEqual(await sample(), state)
        await page.mouse.up()
        await page.mouse.move(1, 1)
      }
    }
  }
  for (const route of ['slider', 'range-slider']) {
    await visit(route)
    for (const surface of ['chiaro', 'scuro']) {
      await setTheme(page, surface)
      const area = fieldGuide(page, surface)
      const off = area.locator('.loruni-slider:has(input:disabled)').first()
      const on = area.locator('.loruni-slider:has(input:enabled)').first()
      const theme = surface === 'scuro' ? 'dark' : 'light'
      const { fill: rail, ink: fill } = palette[theme]
      const text = disabledInk(theme)
      const sample = async () => ({
        rail: (await paint(off.locator('.slider-track'))).fill,
        fill: (await paint(off.locator('.slider-fill'))).fill,
        disks: await Promise.all((await off.locator('.slider-thumb').all()).map(async el => (await paint(el)).fill)),
        label: (await paint(off.locator('.field-label'))).ink,
        value: (await paint(off.locator('.slider-value'))).ink,
      })
      const state = await sample()
      assert.deepEqual(state, { rail, fill, disks: route === 'slider' ? [rail] : [rail, rail], label: text, value: text })
      const paper = theme === 'dark' ? [29, 29, 33] : [250, 250, 250]
      const active = (await paint(on.locator('.slider-track'))).fill
      assert.ok(ratio(rail, paper) < ratio(active, paper), route + ' · traccia attenuata')
      await checkDisabledText(off.locator('.field-label'), on.locator('.field-label'), surface)
      console.log(width, route, surface, 'come Input', rail.join('/'), fill.join('/'), 'cursore', ratio(rail, fill).toFixed(2))
      await off.locator('.slider-track').scrollIntoViewIfNeeded()
      const box = await off.locator('.slider-track').boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      assert.deepEqual(await sample(), state)
      await page.mouse.up()
    }
  }
  for (const [route, field, disabled, option, neighbor] of [
    ['select', 'Ruolo', 'Lingua', 'Responsabile', 'Barista'],
    ['combobox', 'Prodotto', 'Guarnizione', 'Negroni', 'Americano'],
    ['multiselect', 'Cocktail', 'Guarnizioni', 'Negroni', 'Americano'],
    ['text-input', 'In sola lettura', 'Disabilitato'],
    ['textarea', 'In sola lettura', 'Disabilitato'],
  ]) {
    await visit(route)
    for (const surface of ['chiaro', 'scuro']) {
      await setTheme(page, surface)
      const area = route === 'text-input' ? page.locator('.input-guide')
        : fieldGuide(page, surface)
      const control = name => area.getByRole(option ? 'combobox' : 'textbox', { name, exact: true })
      const off = control(disabled)
      const normal = control(field)
      if (option) {
        await normal.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        if (touch) await normal.tap()
        else await normal.click()
        await page.mouse.move(1, 1)
        await page.waitForTimeout(340)
        const row = name => area.getByRole('option', { name, exact: true })
        const blocked = row(option)
        assert.ok(await blocked.isDisabled(), option)
        const available = row(neighbor)
        assert.ok(await available.isEnabled(), neighbor)
        const before = await paint(blocked)
        const normalRow = await paint(available)
        assert.deepEqual(before.fill, normalRow.fill, option + ' · fascia simile a una selezione')
        assert.ok(ratio(before.ink, before.fill) >= 3.5, option + ' · leggibilità')
        assert.ok(ratio(before.ink, normalRow.ink) >= 4, option + ' · distinzione dalla voce attiva')
        console.log(width, option, surface, before.ink.join('/'), ratio(before.ink, before.fill).toFixed(2),
          ratio(before.ink, normalRow.ink).toFixed(2))
        assert.equal(await blocked.innerText(), option)
        if (route === 'multiselect') {
          const sign = blocked.locator('svg.multiselect-sign')
          assert.equal(await blocked.locator('svg').count(), 2)
          assert.deepEqual((await paint(blocked.locator('svg.lucide-martini'))).ink, before.ink)
          assert.deepEqual((await paint(sign)).ink, before.ink)
          assert.equal(await sign.evaluate(el => getComputedStyle(el).rotate), '0deg')
        } else {
          assert.equal(await blocked.locator('svg').count(), 1)
          assert.deepEqual((await paint(blocked.locator('svg'))).ink, before.ink)
        }
        assert.equal((await blocked.boundingBox()).height, 48)
        if (!touch) {
          await blocked.hover()
          assert.deepEqual(await paint(blocked), before)
          await page.mouse.down()
          assert.deepEqual(await paint(blocked), before)
          await page.mouse.up()
        }
        await normal.press('Escape')
      }
      const colors = await distinguish(off, normal, route + ' ' + surface)
      await checkDisabledText(area.locator('label').filter({ hasText: new RegExp('^' + disabled + '$') }),
        normal.locator('xpath=ancestor::div[contains(@class,"loruni-field")]').locator('.field-label'), surface)
      const fieldBox = off.locator('xpath=ancestor::div[contains(@class,"loruni-field")]')
      for (const part of await fieldBox.locator('.multiselect-count, .floating-chevron, .select-value').all()) {
        assert.deepEqual((await paint(part)).ink, colors.ink, route + ' · contenuto disabilitato')
      }
      console.log(width, route, surface, colors.ink.join('/'), colors.fill.join('/'), ratio(colors.ink, colors.fill).toFixed(2))
    }
  }
  await visit('button')
  const reference = await buttonReference(page, await page.locator('html').getAttribute('data-surface'))
  for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
    const control = ' [data-variant=' + variant + ']'
    const disabled = await distinguish(page.locator('.button-disabled' + control),
      page.locator('.button-variants [data-example=available]' + control), variant)
    assert.notDeepEqual(await paint(reference.locator('.loading-variants' + control)), disabled)
    if (variant === 'primary') {
      const loading = page.locator('.button-loading button')
      assert.equal(await loading.count(), 6)
      for (const button of await loading.all()) assert.notDeepEqual(await paint(button), disabled)
    }
  }
  await reference.close()
  await visit('cursor')
  await setTheme(page, 'dark')
  const dark = await paint(page.locator('[data-preview="disabled"] button:disabled'))
  assertDisabledAction(dark, 'primary', 'dark')
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  for (const [width, height] of [[1440,940], [390,844], [320,740]]) await check(width, height)
} finally {
  await browser.close()
  await server.close()
}
