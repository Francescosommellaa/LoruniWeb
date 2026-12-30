import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4389, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
// Inspect the painted popup, including menus without their own surface attribute.
const menuTriggers = {
  button: ['header .floating-trigger'],
  'action-button': ['.action-dots', '[aria-label="Scegli l’orario"]'],
  'split-button': ['.split-button button[aria-controls]'],
  input: ['button[aria-label^="Apri Prefisso"]'],
  select: ['button.select-trigger'],
  breadcrumbs: ['button.select-trigger'],
  combobox: ['button[aria-label^="Apri "]'],
  multiselect: ['button[aria-label^="Apri "]'],
  'time-picker': ['button[aria-label^="Apri "]'],
  'date-picker': ['button[aria-label^="Apri "]'],
}

async function checkMenus(page, route, theme, change) {
  const dark = theme === 'dark'
  const ink = dark ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)'
  const paper = dark ? 'rgb(29, 29, 33)' : 'rgb(250, 250, 250)'
  for (const selector of menuTriggers[route.split('/')[1]] ?? []) {
    const trigger = page.locator(selector).first()
    await change(trigger)
    const popup = page.locator('.floating-menu:popover-open')
    await popup.waitFor()
    const colors = await popup.evaluate(el => {
      const css = getComputedStyle(el)
      return [css.backgroundColor, css.color, css.colorScheme]
    })
    assert.deepEqual(colors, [paper, ink, theme], route + ' ' + selector)
    const item = popup.locator('a:not([aria-current]), .action-options button:enabled, [role=option][aria-selected=false]:not([aria-disabled=true])').first()
    if (await item.count()) {
      assert.ok(await item.isVisible())
      assert.equal(await item.evaluate(n => getComputedStyle(n).color), ink, route)
    }
    await page.keyboard.press('Escape')
    await popup.waitFor({ state: 'hidden' })
  }
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto('http://127.0.0.1:4389/#componenti/text-input')
    const group = page.locator('header').getByRole('radiogroup', { name: 'Tema', exact: true })
    assert.equal(await group.count(), 1, 'Un solo selettore del tema nella testata')
    assert.equal(await group.getByRole('radio').count(), 3)
    const toggle = group.getByRole('radio', { name: 'Scuro', exact: true })
    const light = group.getByRole('radio', { name: 'Chiaro', exact: true })
    assert.ok(await toggle.isVisible())
    const name = page.getByRole('textbox', { name: 'Nome', exact: true })
    await name.fill('Aurora')
    await toggle.focus()
    const position = await page.evaluate(() => scrollY)
    await toggle.press('Space')
    await page.waitForFunction(() => document.getAnimations().some(a => a.animationName === 'theme-smoke'))
    assert.ok(await toggle.evaluate(el => el.checked && el === document.activeElement))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const moving = () => page.evaluate(() => document.getAnimations().some(a => a.animationName?.startsWith('theme-')))
    assert.equal(await moving(), false)
    assert.equal(await name.inputValue(), 'Aurora')
    assert.equal(await page.evaluate(() => scrollY), position)
    const background = () => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)
    const dark = 'rgb(29, 29, 33)'
    assert.equal(await background(), dark)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await moving(), false)
    const change = option => width < 700 ? option.tap() : option.click()
    await change(light)
    await change(toggle)
    await page.waitForTimeout(800)
    assert.ok(await toggle.isChecked())
    assert.equal(await background(), dark)
    assert.equal(await name.inputValue(), 'Aurora')
    await page.locator('header nav a[href="#componenti"]').click()
    const routes = await page.locator('.index-group a').evaluateAll(nodes => nodes.map(n => n.hash))
    assert.ok(routes.length >= 22)
    await page.locator('header nav a[href="#panoramica"]').click()
    routes.push(...await page.locator('.gallery a').evaluateAll(nodes => nodes.map(n => n.hash)), '#panoramica', '#componenti')
    assert.ok(routes.length >= 33)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const surface of ['dark', 'light']) {
      if (surface === 'light') await change(light)
      for (const route of routes) {
        await page.evaluate(hash => { location.hash = hash }, route)
        await page.waitForTimeout(70)
        assert.equal(await background(), surface === 'dark' ? dark : 'rgb(250, 250, 250)', route)
        assert.ok(await page.locator('header img').getAttribute('src').then(src => src.includes(surface === 'dark' ? 'wordmark-paper' : 'wordmark-ink')))
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route + ' ' + width)
        const fields = page.locator('.field-demo')
        if (await fields.count()) {
          assert.equal(await fields.locator('xpath=ancestor::article').count(), 1, route)
          assert.ok(await fields.evaluateAll((demos, value) => demos.every(d => d.dataset.surface === value), surface), route)
        }
        for (const selector of ['.disabled-pair', '.brace-frame', '.button-variants', '.button-disabled']) {
          const samples = page.locator(selector)
          if (await samples.count()) {
            assert.equal(await samples.count(), 1, route)
            assert.equal(await samples.getAttribute('data-surface'), surface, route)
          }
        }
        const wrongSurface = '.loruni-field:not([data-surface=' + surface + '])'
        await checkMenus(page, route, surface, change)
        if (route !== '#componenti/filtri') {
          assert.equal(await page.locator(wrongSurface).count(), 0, route)
          continue
        }
        assert.equal(await page.locator(wrongSurface).count(), 0, route)
        const menus = page.locator('.filtri-guide .filter-menu')
        assert.equal(await menus.count(), 9, route)
        for (const menu of await menus.all()) {
          const field = menu.locator('.filter-search .loruni-field')
          assert.equal(await menu.getAttribute('data-surface'), surface)
          assert.equal(await field.getAttribute('data-surface'), surface)
          const trigger = page.locator('button[aria-controls="' + await menu.getAttribute('id') + '"]')
          await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
          await change(trigger)
          const search = field.getByRole('combobox')
          await search.waitFor()
          assert.equal(await menu.evaluate(el => getComputedStyle(el).backgroundColor), surface === 'dark' ? dark : 'rgb(250, 250, 250)')
          assert.equal(await field.getAttribute('data-surface'), surface)
          assert.equal(await search.evaluate(el => getComputedStyle(el).backgroundColor),
            surface === 'dark' ? 'color(srgb 0.192157 0.192157 0.205882)' : 'rgb(237, 237, 237)')
          await search.press('Escape')
          await menu.waitFor({ state: 'hidden' })
        }
      }
    }
    assert.deepEqual(errors, [])
    console.log(width, routes.length, 'viste, due temi, inversione, focus e movimento ridotto OK')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
