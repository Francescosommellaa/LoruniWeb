import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4733, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4733/'
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []

const settle = nav => nav.evaluate(async el => {
  const animations = () => el.getAnimations({ subtree: true })
  while (animations().length) {
    await Promise.all(animations().map(animation => animation.finished.catch(error => {
      // Releasing a tap can replace the pressed text color before it finishes.
      if (error.name !== 'AbortError' || animation.transitionProperty !== 'color') throw error
    })))
  }
})
const colors = nav => nav.locator('a').evaluateAll(links => links.map(link => getComputedStyle(link).color))
const visible = line => line.evaluate(el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
const frame = (line, time) => line.evaluate((el, ms) => {
  const slide = el.getAnimations().find(animation => animation.transitionProperty === '--section-slide')
  slide.pause()
  slide.currentTime = ms
  return el.getBoundingClientRect().left
}, time)

async function checkMenu(nav) {
  const links = nav.locator('a')
  const [first, middle, last] = [links.first(), links.nth(1), links.last()]
  const active = nav.locator('.indicator')
  const hover = nav.locator('.section-hover')
  await last.hover()
  await settle(nav)
  const normal = await colors(nav)
  const origin = await active.boundingBox()
  await middle.hover()
  await settle(nav)
  assert.deepEqual(await colors(nav), normal, 'Il passaggio deve lasciare invariati i colori del testo')
  assert.deepEqual(await active.boundingBox(), origin)
  assert.equal(await visible(active), true)
  assert.equal(await visible(hover), true)
  assert.equal(await nav.locator('a[aria-current="page"]').textContent(), await last.textContent())
  const target = await middle.boundingBox()
  const line = await hover.boundingBox()
  assert.ok(Math.abs(line.x - target.x) < 1 && Math.abs(line.width - target.width) < 1)
  assert.equal(line.y, origin.y)
  assert.equal(line.height, origin.height)
  assert.ok(line.height >= 2 && line.y >= target.y && line.y + line.height <= target.y + target.height)
  const color = el => getComputedStyle(el).backgroundColor
  assert.equal(await active.evaluate(color), 'rgb(231, 69, 29)')
  assert.equal(await hover.evaluate(color), 'rgb(242, 178, 162)')

  await first.hover()
  const half = await frame(hover, 200)
  assert.ok(Math.abs(half - (line.x + (await first.boundingBox()).x) / 2) < 1)
  await middle.hover()
  assert.ok(Math.abs(await frame(hover, 0) - half) < 1, 'Inversione senza salto')
  await nav.page().emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await hover.boundingBox(), line)
  assert.equal(await hover.evaluate(el => el.getAnimations().length), 0)
  await nav.page().emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await hover.evaluate(el => el.getAnimations().length), 0)
  await nav.page().mouse.move(0, 0)
  await settle(nav)
  assert.equal(await visible(hover), false)
  assert.deepEqual(await active.boundingBox(), origin)
  await first.hover()
  assert.ok(Math.abs(await frame(hover, 0) - origin.x) < 1, 'Partenza dalla sezione attiva')
  await first.click()
  await first.and(nav.locator('[aria-current="page"]')).waitFor()
  await settle(nav)
  assert.equal(await visible(hover), false)
  assert.ok(Math.abs((await active.boundingBox()).x - (await first.boundingBox()).x) < 1)
}

async function open(colorScheme, width, hasTouch = false) {
  const page = await browser.newPage({ colorScheme, viewport: { width, height: 900 }, hasTouch })
  page.setDefaultTimeout(5000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto(url + '#componenti')
  await page.locator('header .indicator').waitFor()
  await page.evaluate(() => document.fonts.ready)
  return page
}

try {
  for (const theme of ['light', 'dark']) {
    const page = await open(theme, 1440)
    await checkMenu(page.locator('header .section-nav'))
    await page.goto(url + '#componenti/navigation-link')
    const demo = page.getByRole('navigation', { name: 'Menu orizzontale' })
    await demo.scrollIntoViewIfNeeded()
    await checkMenu(demo)
    assert.equal(new URL(page.url()).hash, '#componenti/navigation-link')
    assert.equal(await page.locator('header nav a[aria-current]').textContent(), 'Componenti')
    await page.close()
    console.log(theme, '· testo, barre, inversione, uscita, movimento ridotto e selezione locale OK')
  }
  for (const width of [390, 320]) {
    const page = await open('light', width, true)
    const nav = page.locator('header .section-nav')
    await nav.locator('a[href="#fondamenti"]').tap()
    await nav.locator('a[href="#fondamenti"][aria-current]').waitFor()
    await settle(nav)
    assert.equal(await visible(nav.locator('.section-hover')), false)
    await page.close()
    console.log(width, '· tocco senza barra residua OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
