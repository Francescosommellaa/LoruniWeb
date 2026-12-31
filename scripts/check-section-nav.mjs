import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4515, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4515/'
const browser = await chromium.launch({ channel: 'chrome' })
const routes = ['#componenti/griglia', '#componenti/button', '#componenti/navigation-link',
  '#componenti', '#fondamenti/colori', '#panoramica']

// Inspect the same layout that places the links, before ResizeObserver can repair it.
function inspect(watch) {
  if (watch) {
    window.samples = []
    window.observeLine = () => window.samples.push(...inspect())
    window.addEventListener('resize', window.observeLine)
  }
  const problems = []
  for (const bar of document.querySelectorAll('nav.section-nav')) {
    const active = bar.querySelectorAll('a[aria-current="page"]')
    const lines = bar.querySelectorAll('.indicator')
    const name = bar.ariaLabel
    if (active.length !== 1 || lines.length !== 1) {
      problems.push([name, active.length, lines.length])
      continue
    }
    const link = active[0].getBoundingClientRect()
    const line = lines[0].getBoundingClientRect()
    if (!lines[0].checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
        line.height < 2 || line.width <= 0 || Math.abs(line.left - link.left) >= 1 ||
        Math.abs(line.right - link.right) >= 1 || line.bottom > link.bottom || line.top < link.top ||
        lines[0].getAnimations().length) {
      problems.push([name, innerWidth, link.left, link.right, line.left, line.right])
    }
  }
  if (document.documentElement.scrollWidth > innerWidth) problems.push(['overflow', innerWidth, document.documentElement.scrollWidth])
  return problems
}

async function check(colorScheme, hasTouch) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme, hasTouch })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.setDefaultTimeout(5000)
  for (const route of routes) {
    await page.goto(url + route)
    const current = page.locator('header nav a[aria-current="page"]')
    await page.locator('header nav a[aria-current="page"][href="' + route.split('/')[0] + '"]').waitFor()
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(document.querySelector('header .indicator').getAnimations().map(a => a.finished))
    })
    assert.equal(await page.locator('nav.section-nav').count(), route.endsWith('navigation-link') ? 2 : 1)
    await current.focus()
    const failures = await page.evaluate(inspect, true)
    for (const width of [1024, 1023, 801, 800, 769, 768, 641, 640, 639, 390, 320, 390, 320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      failures.push(...await page.evaluate(inspect))
    }
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    failures.push(...await page.evaluate(() => {
      window.removeEventListener('resize', window.observeLine)
      return window.samples
    }), ...await page.evaluate(inspect))
    assert.deepEqual(failures, [], route + ' · bordi della linea al resize')
    assert.ok(await current.evaluate(a => a === document.activeElement))
  }
  const header = page.locator('header nav')
  const line = header.locator('.indicator')
  const choose = async section => {
    const link = header.locator('a[href="#' + section + '"]')
    if (hasTouch) await link.tap()
    else await link.press('Enter')
    await header.locator('a[aria-current="page"][href="#' + section + '"]').waitFor()
  }
  await choose('componenti')
  const halfway = await line.evaluate(el => {
    const animation = el.getAnimations()[0]
    animation.pause()
    animation.currentTime = 200
    return [animation.effect.getTiming().duration, getComputedStyle(el).transitionTimingFunction,
      el.getBoundingClientRect().left]
  })
  assert.equal(halfway[0], 400)
  assert.equal(halfway[1], 'ease-in-out')
  const first = await header.locator('a').first().boundingBox()
  const last = await header.locator('a').last().boundingBox()
  assert.ok(Math.abs(halfway[2] - (first.x + last.x) / 2) < 1)
  await choose('panoramica')
  const restart = await line.evaluate(el => {
    const animation = el.getAnimations()[0]
    animation.pause()
    animation.currentTime = 0
    return el.getBoundingClientRect().left
  })
  assert.ok(Math.abs(restart - halfway[2]) < 1, 'inversione dal punto visibile')
  await page.setViewportSize({ width: 320, height: 740 })
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  assert.deepEqual(await page.evaluate(inspect), [])
  await choose('fondamenti')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await page.evaluate(inspect), [])
  await page.goBack()
  await header.locator('a[aria-current="page"][href="#panoramica"]').waitFor()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.deepEqual(await page.evaluate(inspect), [])
  assert.deepEqual(errors, [])
  await page.close()
  console.log(colorScheme, hasTouch ? 'touch' : 'tastiera', '· resize, inversione, cronologia e movimento ridotto OK')
}

// A slide from the far edge must not enlarge the page even before the next paint.
async function shrinkDuringSlide() {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 } })
  await page.goto(url + '#componenti')
  const header = page.locator('header nav')
  await header.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await header.locator('[href="#panoramica"]').click()
  await header.locator('[href="#panoramica"][aria-current]').waitFor()
  await header.locator('.indicator').evaluate(line => {
    const slide = line.getAnimations()[0]
    slide.pause()
    slide.currentTime = 20
  })
  await page.setViewportSize({ width: 320, height: 900 })
  const edges = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.querySelector('header .indicator').getBoundingClientRect().right,
    document.querySelector('header nav [aria-current]').getBoundingClientRect().right,
  ])
  assert.equal(edges[0], 320)
  assert.ok(Math.abs(edges[1] - edges[2]) < 1)
  for (const width of [641, 645, 650, 656, 657, 769, 801, 833, 993]) {
    await page.setViewportSize({ width, height: 900 })
    assert.ok(await header.evaluate(nav => {
      const bounds = nav.getBoundingClientRect()
      return bounds.left >= document.querySelector('.identity').getBoundingClientRect().right &&
        bounds.right <= nav.closest('header').getBoundingClientRect().right &&
        [...nav.querySelectorAll('a')].every(link => {
          const text = document.createRange()
          text.selectNodeContents(link)
          return text.getClientRects().length === 1
        })
    }), width + ' · voci su una riga entro la testata')
  }
  await page.close()
  console.log('390 → 320 durante il movimento e cambio di disposizione OK')
}

// A route render between resize and the media query event must not consume the OS change.
async function themeDuringResize() {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 }, colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(url + '#componenti/cursor')
  const toggle = page.locator('header').getByRole('radio', { name: 'Sistema', exact: true })
  await toggle.waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await toggle.isChecked(), true)
  assert.equal(await page.locator('header .switch-track').getAttribute('data-surface'), 'light')
  for (const [width, colorScheme, route] of [[320, 'dark', '#panoramica'], [390, 'light', '#componenti']]) {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme })
    await page.goto(url + route)
    await page.locator('header nav a[aria-current][href="' + route + '"]').waitFor()
    await page.waitForFunction(mode => document.documentElement.dataset.surface === mode, colorScheme, { timeout: 5000 })
    assert.equal(await toggle.isChecked(), true)
    assert.equal(await page.locator('header .switch-track').getAttribute('data-surface'), colorScheme)
    assert.deepEqual(await page.evaluate(inspect), [])
  }
  await page.close()
  console.log('Tema di sistema e selettore durante resize e navigazione OK')
}

try {
  await check('light', false)
  await check('dark', true)
  await shrinkDuringSlide()
  await themeDuringResize()
} finally {
  await browser.close()
  await server?.close()
}
