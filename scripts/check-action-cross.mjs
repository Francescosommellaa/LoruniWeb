import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4498, strictPort: true }, logLevel: 'error' })
const base = 'http://127.0.0.1:4498/#componenti/'

async function dotsState(button) {
  return button.evaluate(async el => {
    const paths = [...el.querySelectorAll('svg path')]
    await Promise.all(paths.flatMap(path => path.getAnimations().map(a => a.finished)))
    return paths.map(path => {
      const style = getComputedStyle(path)
      const m = new DOMMatrix(style.transform)
      return [m.e, m.f, Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI), Number(style.opacity)]
    })
  })
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const hit = el => touch ? el.tap() : el.click()
  for (const slug of ['action-button', 'breadcrumbs']) {
    await page.goto(base + slug)
    const dots = page.locator('article .action-dots').first()
    await dots.waitFor()
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      await page.mouse.move(0, 0)
      await dots.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const rest = await dotsState(dots)
      assert.deepEqual(rest, [[-7, 0, 0, 1], [0, 0, 0, 1], [7, 0, 0, 1]])
      if (!touch) {
        await dots.hover()
        const hover = await dotsState(dots)
        assert.ok(hover[1][1] < 0, 'Il punto centrale si solleva')
        assert.deepEqual([hover[0], hover[2]], [rest[0], rest[2]])
      }
      await hit(dots)
      assert.equal(await dots.getAttribute('aria-expanded'), 'true')
      const open = await dotsState(dots)
      assert.deepEqual([open[0], open[2]], [[0, 0, 45, 1], [0, 0, -45, 1]])
      assert.equal(open[1][3], 0)
      await page.keyboard.press('Escape')
      assert.equal(await dots.getAttribute('aria-expanded'), 'false')
      await page.mouse.move(0, 0)
      assert.deepEqual(await dotsState(dots), rest)
    }
    await dots.press('Enter')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await dots.evaluate(el => el.querySelector('svg').getAnimations({ subtree: true }).length), 0)
    await page.keyboard.press('Escape')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await dots.evaluate(el => el.querySelector('svg').getAnimations({ subtree: true }).length), 0)
  }
  await page.goto(base + 'action-button/chiudi')
  const demo = page.locator('section[aria-labelledby="componenti/action-button/chiudi"] .action-demo')
  const cross = demo.getByRole('button', { name: 'Rimuovi Luna' })
  const restore = demo.getByRole('button', { name: 'Ripristina' })
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await cross.waitFor()
    assert.equal(await demo.locator('button').count(), 1)
    assert.ok(await cross.locator('svg').evaluate(el => el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0))
    if (!touch) {
      await cross.hover()
      await page.waitForFunction(el => getComputedStyle(el).rotate === '90deg', await cross.locator('svg').elementHandle())
      await page.mouse.down()
      await page.waitForFunction(el => Number(getComputedStyle(el).scale) < 1, await cross.locator('svg').elementHandle())
      await page.mouse.up()
    } else await hit(cross)
    await restore.waitFor()
    assert.ok(await restore.evaluate(el => el === document.activeElement))
    await restore.press('Space')
    await cross.waitFor()
    assert.ok(await cross.evaluate(el => el === document.activeElement))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await page.goto(base + 'text-input')
  const name = page.getByRole('textbox', { name: 'Nome', exact: true }).first()
  await name.fill('Luna')
  const clear = page.getByRole('button', { name: 'Cancella Nome', exact: true }).first()
  assert.ok(await clear.evaluate(el => el.matches('.action-button.action-remove')))
  await hit(clear)
  assert.equal(await name.inputValue(), '')
  assert.ok(await name.evaluate(el => el === document.activeElement))
  await page.goto(base + 'banner')
  await page.getByRole('button', { name: 'Chiudi banner' }).first().waitFor()
  assert.equal(await page.locator('button[aria-label="Chiudi banner"]:not(.action-button.action-close)').count(), 0)
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'Dots Menu e Breadcrumbs, chiusura, rimozione e focus OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
