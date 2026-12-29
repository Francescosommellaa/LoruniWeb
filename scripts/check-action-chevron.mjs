import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { build, preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
// Render the full matrix in a separate document, outside the Studio build.
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, rollupOptions: { input: 'scripts/chevron-reference.tsx', output: { format: 'iife' } } },
})
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4493, strictPort: true }, logLevel: 'error' })
const base = 'http://127.0.0.1:4493/#componenti/'

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const hit = el => touch ? el.tap() : el.click()
  await page.goto(base + 'action-button/chevron')
  await page.locator('article.action-button-guide').waitFor()
  const demo = page.locator('section[aria-labelledby="componenti/action-button/chevron"] .action-demo')
  const button = demo.getByRole('button', { name: 'Ingredienti di Luna' })
  const ingredients = demo.getByText('Gin, bergamotto e timo.', { exact: true })
  assert.equal(await demo.locator('button').count(), 1)
  assert.equal(await demo.locator('.action-chevron').count(), 1)
  const reference = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  reference.on('pageerror', e => errors.push(e.message))
  await reference.setContent('<!doctype html><div id="root"></div>')
  for (const url of await page.locator('link[rel="stylesheet"]').evaluateAll(links => links.map(link => link.href))) {
    await reference.addStyleTag({ url })
  }
  await reference.addScriptTag({ content: output.find(chunk => chunk.type === 'chunk').code })
  const buttons = reference.locator('.action-chevron')
  await buttons.first().waitFor()
  assert.equal(await buttons.count(), 12)
  const sizes = ['small', 'medium', 'large']
  const variants = ['primary', 'secondary', 'outline', 'ghost']
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    assert.ok(await button.locator('.floating-chevron').isVisible())
    await hit(button)
    await ingredients.waitFor()
    assert.equal(await button.getAttribute('aria-expanded'), 'true')
    await button.press('Space')
    await ingredients.waitFor({ state: 'hidden' })
    assert.equal(await button.getAttribute('aria-expanded'), 'false')
    await reference.evaluate(value => { document.documentElement.dataset.surface = value }, theme)
    for (const [i, button] of (await buttons.all()).entries()) {
      const row = Math.floor(i / 4)
      const side = touch ? 48 : 32 + row * 8
      assert.deepEqual(await button.evaluate(el => {
        const svg = el.querySelector('.floating-chevron')
        return [el.dataset.size, el.dataset.variant, el.offsetWidth, el.offsetHeight,
          svg.getBoundingClientRect().width, svg.checkVisibility({ opacityProperty: true }),
          el.ariaExpanded, !!el.ariaLabel, el.getBoundingClientRect().right <= innerWidth]
      }), [sizes[row], variants[i % 4], side, side, 16 + row * 4, true, 'false', true, true])
      const target = reference.locator('[id="' + await button.getAttribute('aria-controls') + '"]')
      await hit(button)
      await target.waitFor()
      assert.equal(await button.getAttribute('aria-expanded'), 'true')
      const angle = await button.locator('svg').evaluate(async el => {
        await Promise.all(el.getAnimations().map(a => a.finished))
        const m = new DOMMatrix(getComputedStyle(el).transform)
        return Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI)
      })
      assert.equal(Math.abs(angle), row === 0 ? 180 : 90)
      await button.press('Space')
      await target.waitFor({ state: 'hidden' })
    }
    assert.ok(await reference.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await reference.close()
  const arrow = button.locator('svg')
  if (!touch) {
    await page.mouse.move(0, 0)
    await button.hover()
    await page.waitForFunction(el => getComputedStyle(el).rotate === '18deg', await arrow.elementHandle())
    await page.mouse.down()
    await page.waitForFunction(el => getComputedStyle(el).rotate === 'none', await arrow.elementHandle())
    await page.mouse.up()
    await button.press('Enter')
  }
  const frames = await button.evaluate(async el => {
    const icon = el.querySelector('svg')
    await Promise.all(icon.getAnimations().map(a => a.finished))
    el.click()
    await Promise.resolve()
    const transition = icon.getAnimations().find(a => a.transitionProperty === 'transform')
    transition.pause()
    transition.currentTime = 85
    const before = getComputedStyle(icon).transform
    el.click()
    await Promise.resolve()
    return [transition.effect.getTiming().duration, before, getComputedStyle(icon).transform]
  })
  assert.equal(frames[0], 170)
  assert.equal(frames[1], frames[2])
  assert.ok(Math.abs(parseFloat(frames[1].slice(7)) - Math.SQRT1_2) < .01)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await arrow.evaluate(el => el.getAnimations().length), 0)
  await button.press('Enter')
  assert.equal(await button.getAttribute('aria-expanded'), 'true')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await arrow.evaluate(el => el.getAnimations().length), 0)

  for (const slug of ['combobox', 'multiselect']) {
    await page.goto(base + slug)
    const toggles = page.locator('article .text-input-end button[aria-expanded]')
    await toggles.first().waitFor()
    assert.equal(await toggles.count(), await page.locator('article .text-input-end .action-chevron').count())
    const toggle = page.locator('article .text-input-end .action-chevron:enabled').first()
    await hit(toggle)
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
    assert.ok(await toggle.evaluate(el => el.closest('.text-input').querySelector('input') === document.activeElement))
    await page.keyboard.press('Escape')
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  }
  await page.goto(base + 'breadcrumbs')
  const dots = page.locator('.breadcrumbs .action-dots').first()
  await hit(dots)
  assert.equal(await dots.getAttribute('aria-expanded'), 'true')
  assert.equal(await dots.locator('svg').evaluate(el => getComputedStyle(el).transform), 'none')
  await page.keyboard.press('Escape')
  await page.goto(base + 'date-picker')
  await page.locator('.input-examples').first().getByLabel('Disponibilità', { exact: true }).press('ArrowDown')
  const nav = page.locator('.date-calendar:popover-open .date-nav')
  await hit(nav.locator('.action-right'))
  await hit(nav.locator('.action-left'))
  await page.keyboard.press('Escape')
  await page.goto(base + 'cursor')
  await hit(page.locator('.scene-buttons .action-left'))
  assert.equal(await page.locator('.smoke-stage').getAttribute('data-scene'), 'Scuro')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'Chevron, esempio singolo, 12 combinazioni sui due temi e comandi equivalenti OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
