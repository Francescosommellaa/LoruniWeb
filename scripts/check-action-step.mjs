import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4574, strictPort: true }, logLevel: 'error' })
const base = 'http://127.0.0.1:4574/#componenti/'

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const hit = el => touch ? el.tap() : el.click()
  for (const slug of ['number-input', 'breadcrumbs']) {
    await page.goto(base + slug)
    const buttons = page.locator('article .number-step')
    await buttons.first().waitFor()
    assert.ok(await buttons.evaluateAll(nodes => nodes.every(el => {
      const up = el.ariaLabel.startsWith('Aumenta ')
      const field = el.closest('.number-row').querySelector('[role=spinbutton]')
      return el.matches('.action-button.action-' + (up ? 'increment' : 'decrement')) &&
        el.getAttribute('aria-controls') === field.id && el.querySelector(up ? '.lucide-plus' : '.lucide-minus')
    })), slug + ' deve usare gli Action Button del proprio campo')
    if (slug === 'breadcrumbs') {
      const levels = page.getByRole('spinbutton', { name: 'Livelli visibili' })
      await hit(page.getByRole('button', { name: 'Diminuisci Livelli visibili' }))
      assert.equal(await levels.inputValue(), '2')
      await hit(page.getByRole('button', { name: 'Aumenta Livelli visibili' }))
      assert.equal(await levels.inputValue(), '3')
    }
  }
  await page.goto(base + 'action-button/contatore')
  const demo = page.locator('section[aria-labelledby="componenti/action-button/contatore"] .action-demo')
  const plus = demo.locator('.action-increment')
  const minus = demo.locator('.action-decrement')
  const output = demo.locator('output')
  const value = async () => parseInt(await output.innerText(), 10)
  const inFrame = button => button.evaluate(el => {
    const frame = el.closest('.action-demo').getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    return [rect.x - frame.x, rect.y - frame.y]
  })
  await output.waitFor()
  await page.locator('article').evaluate(async article => {
    await document.fonts.ready
    await Promise.all(article.getAnimations().map(a => a.finished))
  })
  assert.equal(await demo.locator('button').count(), 2)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await demo.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    assert.equal(await value(), 2)
    for (const [button, direction] of [[plus, 1], [minus, -1]]) {
      assert.equal(await button.getAttribute('aria-controls'), await output.getAttribute('id'))
      const icon = button.locator('svg')
      assert.ok(await icon.evaluate(el => el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0))
      if (!touch) {
        await button.hover()
        await page.waitForFunction(({ svg, up }) => {
          const transform = getComputedStyle(svg.querySelector('path:last-child')).transform
          if (transform === 'none') return false
          const m = new DOMMatrix(transform)
          return (up ? m.d : m.a) > 1
        }, { svg: await icon.elementHandle(), up: direction === 1 })
      }
      await button.scrollIntoViewIfNeeded()
      const box = await button.boundingBox()
      const local = await inFrame(button)
      assert.equal(box.width, box.height)
      assert.ok(box.width >= (touch ? 48 : 40))
      const previous = await value()
      await hit(button)
      assert.equal(await value(), previous + direction)
      await page.waitForFunction(({ svg, direction }) => {
        const transform = getComputedStyle(svg).transform
        return transform !== 'none' && new DOMMatrix(transform).f * direction < 0
      }, { svg: await icon.elementHandle(), direction })
      assert.deepEqual(await button.boundingBox(), box)
      assert.deepEqual(await inFrame(button), local)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const moving = () => button.locator('.elastic-indicator').evaluate(el => el.getAnimations({ subtree: true }).length)
      assert.equal(await moving(), 0)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await moving(), 0)
    }
    await minus.press('Enter')
    assert.equal(await value(), 1)
    assert.ok(await minus.isDisabled())
    await minus.press('Space')
    assert.equal(await value(), 1)
    await plus.focus()
    await page.keyboard.down('Space')
    await page.waitForFunction(el => parseInt(el.textContent, 10) === 8, await output.elementHandle())
    await page.keyboard.up('Space')
    assert.ok(await plus.isDisabled())
    assert.ok(await plus.evaluate(el => el === document.activeElement))
    await plus.press('Enter')
    assert.equal(await value(), 8)
    for (let i = 0; i < 6; i++) await minus.press('Space')
    assert.equal(await value(), 2)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'Action Button ±, Number Input, Breadcrumbs, limiti, movimento e tenuta OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
