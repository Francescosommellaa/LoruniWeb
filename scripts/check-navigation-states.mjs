import { settledRow } from './painted-row.mjs'
import { simulate } from './demo-actions.mjs'
import { navigationReference } from './navigation-reference.mjs'
// After both builds. Reuse Chrome and an installed copy of Playwright.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const studio = await serve('studio', 4287)
const site = await serve('.', 4288)
const route = '#componenti/navigation-link'
const url = 'http://127.0.0.1:4287/' + route

async function current(menu, href) {
  const active = menu.locator('[aria-current]')
  await active.first().waitFor({ state: 'attached', timeout: 2000 })
  assert.deepEqual(await active.evaluateAll(nodes => nodes.map(a => [a.hash, a.ariaCurrent])), [[href, 'page']])
}

function contrast(a, b) {
  function luminance(rgb) {
    const linear = rgb.match(/\d+/g).slice(0, 3).map(n => n / 255)
      .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// Check the text against the base and the moving front, including a transparent Ghost.
async function readable(link, painted) {
  const [text, background, wave] = await link.evaluate(el => {
    const ink = getComputedStyle(el.ariaCurrent === 'page' && el.closest('.vertical-menu')?.querySelector('.vertical-selection') || el)
    const canvas = el.querySelector('canvas')
    return [ink.color, ink.backgroundColor === 'rgba(0, 0, 0, 0)' ? getComputedStyle(document.body).backgroundColor : ink.backgroundColor,
      canvas && getComputedStyle(canvas).color]
  })
  for (const fill of [painted ?? background, wave].filter(Boolean)) assert.ok(contrast(text, fill) >= 4.5, text + ' on ' + fill)
}

async function marked(link) {
  assert.equal(await link.evaluate(el => {
    const mark = getComputedStyle(el, '::after')
    return el.ariaCurrent === 'page' && mark.content !== 'none' && parseFloat(mark.width) >= 12 &&
      parseFloat(mark.height) >= 2 && mark.backgroundColor === getComputedStyle(el).color
  }), true, 'indicatore persistente sopra la superficie')
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
    await page.goto(url)
    const menus = page.locator('.navigation-preview nav, .navigation-horizontal nav')
    const guide = page.locator('.navigation-link-guide')
    async function checkMenus() {
      await guide.waitFor()
      assert.equal(await menus.count(), 2, 'menu verticale e orizzontale')
      await current(menus.first(), '#orari')
      await current(menus.last(), '#orari')
      await current(page.locator('header nav'), '#componenti')
    }
    await checkMenus()
    await page.reload()
    await checkMenus()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    assert.equal(await menus.last().evaluate(nav => new Set([...nav.querySelectorAll("a")].map(a => a.offsetTop)).size), 1, 'menu su una riga')
    assert.ok(await guide.locator('a[data-full]').first().evaluate(a =>
      a.offsetHeight - a.querySelector('.button-content').offsetHeight >= 16), 'spazio sopra e sotto il testo')
    const sizes = guide.locator('.navigation-sizes a')
    assert.deepEqual(await sizes.evaluateAll(nodes => nodes.map(a => a.offsetHeight)), touch ? [48, 48, 48] : [32, 40, 48])
    assert.ok(await guide.locator('a[data-full]').first().evaluate(a => a.offsetWidth === a.parentElement.clientWidth))
    const icon = guide.locator('.navigation-icons a').first()
    assert.ok(await icon.evaluate(a => a.innerText === '' && a.offsetWidth === a.offsetHeight && !!a.querySelector('svg[aria-hidden=true]')))
    assert.ok(await guide.evaluate(el => document.documentElement.scrollWidth <= innerWidth &&
      !el.querySelector('a :is(a, button, input, [tabindex]), a[data-visited], a[disabled], .scia') &&
      [...el.querySelectorAll('a')].every(a => a.matches(
        'a[href]:not([role],[aria-disabled]), .navigation-disabled a.navigation-link[role=link][aria-disabled=true]:not([href],[tabindex],[aria-current])'
      ) && a.scrollWidth <= a.clientWidth + 1 &&
        (!matchMedia('(any-pointer: coarse)').matches || (a.offsetHeight >= 48 && a.offsetWidth >= 48)))))
    const regular = menus.first().locator('a')
    await regular.nth(1).focus()
    await page.keyboard.press('Shift+Tab')
    assert.ok(await regular.first().evaluate(a => a.matches(':focus-visible') && getComputedStyle(a).outlineWidth === '2px'))
    const [ring, paper] = await regular.first().evaluate(a => [getComputedStyle(a).outlineColor, getComputedStyle(document.body).backgroundColor])
    assert.ok(contrast(ring, paper) >= 3)
    async function interaction(link, isCurrent = false, movingFill = false) {
      await link.scrollIntoViewIfNeeded()
      const background = () => movingFill ? settledRow(link) : link.evaluate(a => getComputedStyle(a).backgroundColor)
      await readable(link, movingFill ? await background() : undefined)
      if (touch) return
      const bounds = await link.boundingBox()
      const rest = await background()
      await link.hover()
      await page.waitForTimeout(720)
      const hover = await background()
      assert.notEqual(hover, rest, 'il passaggio è riconoscibile')
      await readable(link, movingFill ? await background() : undefined)
      if (isCurrent) await marked(link)
      await page.mouse.down()
      await page.waitForTimeout(380)
      assert.ok(await link.evaluate(a => a.matches(':active')))
      assert.notEqual(await background(), hover, 'la pressione si distingue dal passaggio')
      await readable(link, movingFill ? await background() : undefined)
      if (isCurrent) await marked(link)
      assert.deepEqual(await link.boundingBox(), bounds)
      await page.mouse.move(0, 0)
      await page.mouse.up()
      await page.waitForTimeout(360)
      assert.deepEqual(await link.boundingBox(), bounds)
    }
    for (const link of [regular.first(), regular.last()]) await interaction(link, false, true)
    for (const link of await guide.locator('.navigation-surfaces a').all()) {
      await interaction(link)
    }
    await navigationReference(page)
    const original = page.locator('.navigation-guide')
    const originalMenus = original.locator('.navigation-preview nav')
    assert.equal(await originalMenus.count(), 2)
    for (const menu of await originalMenus.all()) await current(menu, route)
    assert.equal(await originalMenus.last().evaluate(nav => new Set([...nav.children].map(a => a.offsetTop)).size), 1)
    const samples = original.locator('.navigation-states')
    for (const state of ['default', 'hover', 'active', 'focus']) {
      const pair = samples.locator('a[data-sample=' + state + ']')
      assert.equal(await pair.count(), 2, state)
      await current(pair.first().locator('..'), route)
      await marked(samples.locator('a[data-sample=' + state + '][aria-current]'))
      for (const link of await pair.all()) await readable(link)
    }
    const selected = samples.locator('a[data-sample=default][aria-current]')
    await interaction(selected, true)
    const surfaces = original.locator('.navigation-surfaces a')
    assert.equal(await surfaces.count(), 3)
    for (const link of await surfaces.all()) await interaction(link)
    if (!touch) {
      await selected.hover()
      await page.waitForTimeout(120)
      assert.ok(await selected.evaluate(a => a.querySelector('canvas').getAnimations().some(t => t.effect.getTiming().duration === 560)))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.equal(await selected.evaluate(a => a.getAnimations({ subtree: true }).length), 0)
      await marked(selected)
    }
    const native = page.locator('.native-navigation')
    const originalURL = page.url()
    const activate = a => touch ? a.tap() : a.click()
    for (const hash of ['#fondamenti/gradienti', '#componenti/button', '#componenti/link', '#componenti', '#componenti/banner', '#componenti/brace', '#fondamenti/colori']) {
      const item = native.locator('a[href="' + hash + '"]')
      if (hash === '#fondamenti/colori') {
        await activate(native.getByRole('button', { name: 'Livelli intermedi' }))
        if (touch) await item.tap()
        else await item.press('Enter')
      } else await activate(item)
      await page.waitForURL(new URL(hash, originalURL).href)
      await page.goBack()
      await page.waitForURL(originalURL)
    }
    await page.goto(url)
    await checkMenus()
    if (!touch) {
      await page.evaluate(() => document.addEventListener('contextmenu', event => {
        queueMicrotask(() => { document.body.dataset.nativeMenu = String(!event.defaultPrevented && !!event.target.closest('a[href]')) })
      }, { once: true }))
      await regular.first().click({ button: 'right' })
      assert.equal(await page.locator('body').getAttribute('data-native-menu'), 'true')
      assert.equal(page.url(), url)
    }
    const choose = a => touch ? a.tap() : a.press('Enter')
    await simulate(regular.first(), choose)
    await current(menus.first(), '#carta')
    await current(menus.last(), '#orari')
    await current(page.locator('header nav'), '#componenti')
    await simulate(regular.last(), choose)
    await checkMenus()
    await choose(page.locator('.component-pages a[rel=prev]'))
    await page.waitForSelector('h1:text-is("Link")')
    await page.goBack()
    await checkMenus()
    await page.goForward()
    await page.waitForSelector('h1:text-is("Link")')
    await page.goBack()
    await checkMenus()
    await page.goto('http://127.0.0.1:4288/#bar')
    const bar = page.locator('#bar-nav')
    await current(bar, '#bar')
    await page.evaluate(() => { location.hash = 'cocktail' })
    await page.waitForSelector('#bar-nav [href="#cocktail"][aria-current=page]', { state: 'attached' })
    await current(bar, '#cocktail')
    await page.goBack()
    await page.waitForSelector('#bar-nav [href="#bar"][aria-current=page]', { state: 'attached' })
    await current(bar, '#bar')
    assert.deepEqual(errors, [])
    console.log(width, 'OK stati, contrasto, taglie, ancore e cronologia')
    await page.close()
  }
} finally {
  await browser.close()
  await studio.close()
  await site.close()
}
