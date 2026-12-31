import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { assertSelected } from './selected-option.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })

async function check(route, theme, width, height) {
  const touch = width < 700
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  p.setDefaultTimeout(5000)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  const popup = p.locator('.floating-menu:popover-open')
  const band = popup.locator('.select-highlight')
  const row = name => popup.getByRole('option', { name, exact: true })
  const field = name => p.getByRole('combobox', { name, exact: true })
  const click = el => touch ? el.tap() : el.click()
  const settle = () => popup.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
  async function open(button) {
    await button.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await click(button)
    await popup.waitFor()
    await settle()
  }
  const choice = theme === 'dark' ? [250, 250, 250, 255] : [29, 29, 33, 255]
  const previewFill = theme === 'dark' ? [69, 69, 72, 255] : [242, 242, 242, 255]
  async function checked(name) {
    const option = row(name)
    assert.equal(await option.getAttribute('aria-selected'), 'true')
    const multipleFill = await assertSelected(option, theme)
    await painted(option, multipleFill ?? choice, name)
  }
  async function aligned(name) {
    assert.ok(await band.isVisible(), 'fondo visibile su ' + name)
    const box = await row(name).boundingBox()
    const area = await band.boundingBox()
    for (const k of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(area[k] - box[k]) < 1, name + ' · ' + k)
    await painted(row(name), await row(name).getAttribute('aria-selected') === 'true' ? choice : previewFill, name)
  }
  async function painted(item, expected, name) {
    const box = await item.boundingBox()
    // A correctly positioned but covered or transparent marker must fail.
    const bytes = await p.screenshot({ clip: { x: Math.round(box.x + 7), y: Math.round(box.y + box.height / 2), width: 1, height: 1 } })
    const pixel = await p.evaluate(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const context = new OffscreenCanvas(1, 1).getContext('2d')
      context.drawImage(bitmap, 0, 0)
      return [...context.getImageData(0, 0, 1, 1).data]
    }, [...bytes])
    assert.deepEqual(pixel, expected, name)
  }
  try {
    await p.goto(base + '#componenti/' + route)
    await setTheme(p, theme)
    await p.locator('article.component-documentation').waitFor()
    await p.evaluate(() => document.fonts.ready)
    await p.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    if (route === 'select') {
      await open(p.locator('.switcher button'))
      const current = popup.locator('a[aria-current]')
      await assertSelected(current, theme)
      await painted(current, choice, 'Studio')
      await popup.getByRole('link', { name: /Sito web/ }).hover()
      await painted(current, choice, 'Studio al passaggio su Sito web')
      await p.keyboard.press('Escape')
      await popup.waitFor({ state: 'hidden' })
      const role = field('Ruolo')
      await open(role)
      await click(row('Barista'))
      await open(role)
      await checked('Barista')
      await row('Barista').hover()
      await aligned('Barista')
      await row('Magazzino').hover()
      const motion = await band.evaluate(n => {
        const slide = n.getAnimations().find(a => a.transitionProperty === 'transform')
        if (!slide) return null
        slide.pause()
        slide.currentTime = 200
        return [slide.effect.getTiming().duration, slide.effect.getTiming().easing, n.getBoundingClientRect().y]
      })
      assert.ok(motion && motion[0] === 400 && motion[1] === 'ease-in-out')
      const start = await row('Barista').boundingBox()
      const end = await row('Magazzino').boundingBox()
      assert.ok(Math.abs(motion[2] - (start.y + end.y) / 2) < 1)
      await row('Barista').hover()
      assert.ok((await band.boundingBox()).y < end.y - 1)
      await settle()
      await aligned('Barista')
      await row('Responsabile').hover()
      assert.ok(!await band.isVisible())
      await checked('Barista')
      await row('Accoglienza').hover()
      await role.press('ArrowDown')
      await settle()
      await aligned('Sala')
      await checked('Barista')
      assert.equal(await role.innerText(), 'Barista')
      assert.equal(await row('Sala').getAttribute('aria-selected'), 'false')
      await row('Magazzino').hover()
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await aligned('Magazzino')
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await band.evaluate(n => n.getAnimations().length), 0)
      await row('Sala').hover()
      await click(row('Sala'))
      assert.equal(await popup.count(), 0)
      assert.equal(await role.innerText(), 'Sala')
      await open(role)
      await checked('Sala')
      assert.equal(await row('Barista').getAttribute('aria-selected'), 'false')
      await p.mouse.move(1, 1)
      await checked('Sala')
      await role.press('Home')
      await settle()
      await aligned('Barista')
      await checked('Sala')
      await role.press('ArrowDown')
      await settle()
      assert.equal(await row('Sala').evaluate(n => getComputedStyle(n).outlineColor === getComputedStyle(n).color), true)
      await p.keyboard.press('Escape')
      await open(field('Fascia oraria'))
      await p.keyboard.press('End')
      await settle()
      await aligned('01:30')
      await p.emulateMedia({ forcedColors: 'active' })
      await p.keyboard.press('Home')
      assert.equal(await row('17:00').evaluate(n => getComputedStyle(n).outlineStyle), 'solid')
      assert.equal(await band.evaluate(n => n.getAnimations().length), 0)
    } else if (route === 'select/due-livelli') {
      const demo = p.locator('[aria-labelledby="componenti/select/due-livelli"]')
      const trigger = demo.getByRole('button', { name: 'Componi il servizio' })
      assert.ok(await trigger.isVisible(), 'esempio autonomo di NestedSelect')
      await open(trigger)
      await click(row('Bicchiere'))
      const search = popup.getByRole('combobox')
      await search.fill('còp')
      assert.deepEqual(await popup.getByRole('option').allInnerTexts(), ['Coppa'])
      await search.press('ArrowDown')
      await search.press('Enter')
      assert.equal(await popup.count(), 0)
      assert.ok(await trigger.evaluate(n => n === document.activeElement))
      await open(trigger)
      assert.match(await row('Bicchiere').innerText(), /Coppa/)
      await click(row('Guarnizioni'))
      await click(row('Menta'))
      await click(row('Lime'))
      await settle()
      await checked('Menta')
      await checked('Lime')
      await click(popup.getByRole('button', { name: 'Torna ai gruppi' }))
      assert.equal(await search.inputValue(), '')
      await click(row('Bicchiere'))
      await settle()
      await checked('Coppa')
      await search.press('Escape')
      await click(row('Guarnizioni'))
      await settle()
      await checked('Lime')
      await search.press('Escape')
      await search.press('Escape')
      assert.equal(await popup.count(), 0)
      assert.ok(await trigger.evaluate(n => n === document.activeElement))
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    } else if (route === 'filtri') {
      await open(p.locator('[aria-labelledby="componenti/filtri/base"]').getByRole('button', { name: 'Aggiungi filtro' }))
      await row('Gusto').hover()
      await settle()
      await aligned('Gusto')
      await row('Base').hover()
      await settle()
      await aligned('Base')
      await click(row('Gusto'))
      await click(row('Agrumato'))
      await open(p.getByRole('button', { name: 'Gusto · Agrumato', exact: true }).first())
      await checked('Agrumato')
      await row('Erbaceo').hover()
      await settle()
      await aligned('Erbaceo')
      await checked('Agrumato')
      await p.mouse.move(1, 1)
      await checked('Agrumato')
      await click(row('Erbaceo'))
      assert.equal(await popup.count(), 0)
      await open(p.getByRole('button', { name: 'Gusto · Erbaceo', exact: true }).first())
      await checked('Erbaceo')
      assert.equal(await row('Agrumato').getAttribute('aria-selected'), 'false')
    } else {
      const combo = field(route === 'multiselect' ? 'Cocktail' : 'Prodotto')
      await open(combo)
      await click(row('Americano'))
      if (route === 'combobox') await open(combo)
      await checked('Americano')
      await row('Spritz').hover()
      await settle()
      await aligned('Spritz')
      await checked('Americano')
      await p.mouse.move(1, 1)
      const start = await row('Spritz').boundingBox()
      const end = await row('Americano').boundingBox()
      const returning = await band.evaluate(n => {
        const slide = n.getAnimations().find(a => a.transitionProperty === 'transform')
        if (!slide) return null
        slide.pause()
        const y = [0, 200].map(t => {
          slide.currentTime = t
          return n.getBoundingClientRect().y
        })
        slide.play()
        return { duration: slide.effect.getTiming().duration, y }
      })
      assert.equal(returning?.duration, 400)
      assert.ok(Math.abs(returning.y[0] - start.y) < 1)
      assert.ok(Math.abs(returning.y[1] - (start.y + end.y) / 2) < 1)
      await settle()
      assert.ok(!await band.isVisible())
      await checked('Americano')
    }
    assert.deepEqual(errors, [])
    console.log('PASS', route, theme, width)
  } finally {
    await p.close()
  }
}

try {
  for (const surface of ['light', 'dark']) {
    for (const name of ['select', 'combobox', 'multiselect', 'filtri', 'select/due-livelli']) await check(name, surface, 1440, 960)
    await check('select/due-livelli', surface, 390, 844)
    await check('select/due-livelli', surface, 320, 740)
  }
} finally {
  await browser.close()
  await server?.close()
}
