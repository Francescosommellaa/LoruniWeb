import { buttonReference } from './button-reference.mjs'
import { assertDisabledAction, paint } from './disabled-contrast.mjs'
// After pnpm studio:deploy, pass an existing Playwright installation and optionally the Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4189, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4189/'

function luminance(rgb) {
  const [r, g, b] = rgb.match(/\d+/g).map(Number).map(n => n / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    await page.goto(url + '#componenti')
    const entry = page.locator('a[href="#componenti/button"]')
    assert.ok(await entry.isVisible(), 'Button raggiungibile da Componenti')
    await entry.click()
    await page.waitForURL(url + '#componenti/button')
    await page.waitForSelector('h1:text-is("Button")')
    await page.evaluate(() => document.fonts.ready)
    const type = variant => page.locator('.button-types [data-size=medium][data-variant=' + variant + ']')
    const button = type('primary')
    const count = page.locator('.button-variants output')
    const layout = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    assert.ok(await layout())
    assert.equal(await page.locator('.button-variants button').count(), 4)
    assert.equal(await page.locator('.button-disabled button:disabled').count(), 4)
    assert.equal(await page.locator('.button-states').count(), 0)
    for (const [selector, names] of [
      ['.button-sizes', ['Piccolo', 'Medio', 'Grande']],
      ['.button-types', ['Principale', 'Secondario', 'Con bordo', 'Senza sfondo']],
    ]) {
      const group = page.locator(selector)
      assert.deepEqual(await group.locator('button:visible').evaluateAll(nodes => nodes.map(n => n.ariaLabel)),
        names.map(name => 'Continua · ' + name))
      assert.deepEqual(await group.evaluate(el => {
        const copy = el.cloneNode(true)
        copy.querySelectorAll('button, output').forEach(n => n.remove())
        return copy.textContent.trim()
      }), '')
      assert.deepEqual(await group.locator('button').allInnerTexts(), names.map(() => 'Continua'))
    }
    assert.doesNotMatch(await page.locator('article').innerText(), /danger/i)
    assert.equal(await button.evaluate(el => el.type), 'button')
    if (touch) await button.tap()
    else {
      await button.focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      assert.ok(await button.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
      await page.keyboard.press('Enter')
    }
    assert.match(await count.innerText(), /\b1\b/)
    await button.focus()
    const check = button.locator('.lucide-check')
    assert.ok(await check.isVisible())
    assert.equal(await button.getAttribute('aria-disabled'), 'true')
    await page.keyboard.press('Space')
    await button.evaluate(el => { for (let i = 0; i < 50; i++) el.click() })
    assert.match(await count.innerText(), /\b1\b/)
    await check.waitFor({ state: 'detached', timeout: 1600 })
    assert.ok(await button.isEnabled())
    await page.keyboard.press('Space')
    assert.match(await count.innerText(), /\b2\b/)
    // Hover uses the same Primary example that just confirmed the second action.
    assert.ok(await check.isVisible())
    assert.equal(await button.getAttribute('aria-disabled'), 'true')
    await check.waitFor({ state: 'detached', timeout: 1600 })
    assert.ok(await button.isEnabled())
    assert.equal(await button.getAttribute('aria-disabled'), null)
    for (const [size, pixels] of [['Small', 32], ['Medium', 40], ['Large', 48]]) {
      assert.equal((await page.locator('.button-sizes [data-size=' + size.toLowerCase() + ']').boundingBox()).height, touch ? 48 : pixels)
    }
    for (const variant of ['Primary', 'Secondary', 'Outline', 'Ghost']) {
      const button = type(variant.toLowerCase())
      const style = () => button.evaluate(el => {
        const { backgroundColor, color, borderColor } = getComputedStyle(el)
        return [backgroundColor, color, borderColor]
      })
      assert.equal(await button.getAttribute('data-variant'), variant.toLowerCase())
      if (!touch) {
        await page.mouse.move(0, 0)
        const rest = await style()
        await button.hover()
        const hover = await style()
        assert.notDeepEqual(hover, rest, variant + ' hover')
        await page.mouse.down()
        assert.notDeepEqual(await style(), hover, variant + ' pressed')
        await page.mouse.up()
      }
    }
    const reference = await buttonReference(page)
    const cells = reference.locator('section button')
    assert.equal(await cells.count(), 28)
    const samples = []
    for (const controls of [cells, reference.locator('.variant-sizes button, .loading-variants button, .button-disabled-sizes button'), page.locator('.button-variants button, .button-disabled button, .button-loading button')]) {
      for (const control of await controls.all()) {
        const [fg, bg, w, available, disabled] = await control.evaluate(el => {
          let bg = el
          while (getComputedStyle(bg).backgroundColor === 'rgba(0, 0, 0, 0)') bg = bg.parentElement
          return [getComputedStyle(el).color, getComputedStyle(bg).backgroundColor,
            el.getBoundingClientRect().width, el.parentElement.clientWidth, el.disabled && el.dataset.variant]
        })
        assert.ok(w > 0 && w <= available, 'campione visibile senza overflow')
        if (disabled) assertDisabledAction(await paint(control), disabled, 'light')
        else samples.push([fg, bg])
      }
    }
    for (const [fg, bg] of samples) {
      const a = luminance(fg), b = luminance(bg)
      assert.ok((Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05) >= 4.5, fg + ' on ' + bg)
    }
    assert.equal(await page.locator('.button-sizes button').first().locator('svg').count(), 0)
    const sizes = ['small', 'medium', 'large']
    const sampleSizes = nodes => nodes.map(n => n.dataset.size)
    const icons = page.locator('.button-icons button')
    assert.deepEqual(await icons.evaluateAll(sampleSizes), [...sizes, ...sizes])
    for (const [i, icon] of (await icons.all()).entries()) {
      assert.ok(await icon.and(page.getByRole('button', { name: 'Continua', exact: true })).isVisible())
      assert.ok(await icon.locator('svg').isVisible())
      assert.equal(await icon.innerText(), '')
      const box = await icon.boundingBox()
      assert.equal(box.width, box.height)
      assert.equal(await icon.evaluate(el => parseFloat(getComputedStyle(el).borderRadius) >= el.offsetHeight / 2), i >= 3)
    }
    const arrows = page.locator('.button-prefix-suffix button')
    assert.equal(await arrows.count(), 6)
    assert.deepEqual(await arrows.evaluateAll(sampleSizes), [...sizes, ...sizes])
    assert.equal(await page.getByRole('button', { name: 'Scambia' }).count(), 0)
    const both = reference.getByRole('button', { name: 'Scambia' })
    assert.ok(await both.isVisible())
    assert.equal(await arrows.and(page.locator('[data-icon-only]')).count(), 0)
    for (const [i, control] of [...await arrows.all(), both].entries()) {
      const label = await control.locator('.button-label').boundingBox()
      assert.ok(label.width > 0)
      const glyphs = control.locator('svg')
      assert.equal(await glyphs.count(), i === 6 ? 2 : 1)
      const first = await glyphs.first().boundingBox()
      const last = await glyphs.last().boundingBox()
      if (i < 3 || i === 6) assert.ok(first.width > 0 && first.x + first.width <= label.x)
      if (i >= 3) assert.ok(last.width > 0 && last.x >= label.x + label.width)
    }
    const rounded = page.locator('.button-rounded button')
    assert.deepEqual(await rounded.evaluateAll(sampleSizes), sizes)
    for (const item of await rounded.all()) {
      assert.ok(await item.evaluate(n => n.offsetWidth > n.offsetHeight && n.offsetHeight > 0 &&
        parseFloat(getComputedStyle(n).borderRadius) >= n.offsetHeight / 2))
    }
    const unavailable = reference.locator('.button-disabled-sizes button')
    const disabledVariants = page.locator('.button-disabled [data-example=disabled] button')
    assert.deepEqual(await unavailable.evaluateAll(sampleSizes), sizes)
    assert.deepEqual(await disabledVariants.evaluateAll(nodes => nodes.map(n => n.dataset.variant)),
      ['primary', 'secondary', 'outline', 'ghost'])
    assert.equal(await page.locator('.button-disabled-sizes').count(), 0)
    assert.equal(await disabledVariants.locator('.button-glyph, svg').count(), 0)
    assert.deepEqual(await disabledVariants.evaluateAll(items => items.map(b => b.parentElement.innerText)),
      Array(4).fill('Continua'))
    assert.deepEqual(await disabledVariants.evaluateAll(items => items.map(b => b.ariaLabel)),
      ['Principale', 'Secondario', 'Con bordo', 'Senza sfondo'].map(name => 'Continua · ' + name))
    for (const control of [...await unavailable.all(), ...await disabledVariants.all()]) {
      assert.ok(await control.isVisible())
      assert.ok(await control.evaluate(n => {
        n.focus()
        n.click()
        return n.disabled && !n.matches(':focus, [data-wave], [data-confirmed]')
      }))
    }
    const withText = page.locator('.button-loading-text button')
    assert.deepEqual(await withText.evaluateAll(sampleSizes), sizes)
    for (const control of await withText.all()) {
      assert.equal(await control.getAttribute('aria-busy'), 'true')
      assert.equal(await control.getAttribute('aria-disabled'), 'true')
      assert.ok(await control.evaluate(el => {
        const label = el.querySelector('.button-label')
        const shaker = el.querySelector('.button-shaker')
        const visible = node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
        const text = label.getBoundingClientRect()
        const glyph = shaker.getBoundingClientRect()
        const box = el.getBoundingClientRect()
        return visible(label) && visible(shaker) && label.innerText === 'Continua' && text.width > 0 &&
          glyph.width > 0 && glyph.left >= box.left && glyph.right <= text.left && text.right <= box.right
      }), 'Shaker e testo visibili e separati')
    }
    const loading = reference.locator('.button-load [data-size=large]')
    await loading.scrollIntoViewIfNeeded()
    const before = await reference.locator('.button-load output').innerText()
    const normal = await loading.boundingBox()
    if (touch) await loading.tap()
    else await loading.click()
    assert.equal(await loading.getAttribute('aria-busy'), 'true')
    assert.equal((await loading.boundingBox()).width, normal.width)
    await loading.focus()
    await reference.keyboard.press('Enter')
    await loading.evaluate(el => el.click())
    assert.equal(await reference.locator('.button-load output').innerText(), before)
    await reference.close()
    const disabled = page.locator('.button-disabled [data-example=disabled] [data-variant=primary]:disabled')
    assert.ok(await disabled.evaluate(el => el.disabled))
    const result = page.locator('.button-variants output')
    const disabledBefore = await result.innerText()
    await disabled.evaluate(el => el.click())
    assert.equal(await result.innerText(), disabledBefore)
    const only = icons.last()
    assert.ok(await only.and(page.getByRole('button', { name: 'Continua' })).isVisible())
    assert.equal((await only.boundingBox()).width, (await only.boundingBox()).height)
    const wide = page.locator('.button-wide [data-icon-only]')
    assert.ok((await wide.boundingBox()).width > normal.width)
    const wideCount = page.locator('.button-wide output')
    const old = await wideCount.innerText()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await wide.click()
    assert.notEqual(await wideCount.innerText(), old)
    assert.ok(await wide.evaluate(el => !el.getAnimations({ subtree: true }).length))
    assert.ok(await layout())
    await page.reload()
    await button.waitFor()
    assert.deepEqual(errors, [])
    console.log(width, 'Button OK', url)
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
