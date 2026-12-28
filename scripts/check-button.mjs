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
    const button = page.locator('.button-preview button')
    const count = page.locator('.button-preview output')
    const choose = (name, label) => page.getByLabel(name, { exact: true }).selectOption({ label })
    const layout = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    assert.ok(await layout())
    assert.equal(await page.locator('.button-states button').count(), 24)
    assert.deepEqual(await page.getByLabel('Variante', { exact: true }).locator('option').allTextContents(), ['Primary', 'Secondary', 'Outline', 'Ghost'])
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
    for (const [size, pixels] of [['Small', 32], ['Medium', 40], ['Large', 48]]) {
      await choose('Dimensione', size)
      assert.equal((await button.boundingBox()).height, touch ? 48 : pixels)
    }
    for (const variant of ['Primary', 'Secondary', 'Outline', 'Ghost']) {
      await choose('Variante', variant)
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
    const samples = await page.locator('.button-states button').evaluateAll(nodes => nodes.map(el => {
      let bg = el
      while (getComputedStyle(bg).backgroundColor === 'rgba(0, 0, 0, 0)') bg = bg.parentElement
      return [getComputedStyle(el).color, getComputedStyle(bg).backgroundColor, el.getBoundingClientRect().width, el.parentElement.clientWidth]
    }))
    for (const [fg, bg, w, available] of samples) {
      const a = luminance(fg), b = luminance(bg)
      assert.ok((Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05) >= 4.5, fg + ' on ' + bg)
      assert.ok(w > 0 && w <= available, 'campione visibile senza overflow')
    }
    await choose('Variante', 'Primary')
    await choose('Icona', 'Nessuna')
    assert.equal(await button.locator('svg').count(), 0)
    for (const pos of ['Iniziale', 'Finale']) {
      await choose('Icona', pos)
      const icon = await button.locator('svg').boundingBox()
      const label = await button.getByText('Continua', { exact: true }).boundingBox()
      assert.ok(pos === 'Iniziale' ? icon.x < label.x : icon.x > label.x)
    }
    const before = await count.innerText()
    const normal = await button.boundingBox()
    await choose('Stato', 'Loading')
    assert.equal(await button.getAttribute('aria-busy'), 'true')
    assert.equal((await button.boundingBox()).width, normal.width)
    await button.focus()
    await page.keyboard.press('Enter')
    await button.evaluate(el => el.click())
    assert.equal(await count.innerText(), before)
    await choose('Stato', 'Disabled')
    assert.ok(await button.evaluate(el => el.disabled))
    await button.evaluate(el => el.click())
    assert.equal(await count.innerText(), before)
    await choose('Stato', 'Default')
    await choose('Icona', 'Solo icona')
    assert.ok(await page.locator('.button-preview').getByRole('button', { name: 'Continua' }).isVisible())
    assert.equal((await button.boundingBox()).width, (await button.boundingBox()).height)
    await choose('Larghezza', 'Completa')
    assert.ok((await button.boundingBox()).width > normal.width)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await button.click()
    assert.notEqual(await count.innerText(), before)
    assert.ok(await button.evaluate(el => !el.getAnimations({ subtree: true }).length))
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
