import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const base = process.argv[3] || server.resolvedUrls.local[0]
const errors = []

async function open(width) {
  const page = await browser.newPage({ viewport: { width, height: 960 }, hasTouch: width < 700 })
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.setDefaultTimeout(5000)
  await page.goto(base + '#componenti')
  await page.locator('.index-group').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function check(target, gesture) {
  await target.hover()
  await target.page().waitForTimeout(210)
  const value = await target.evaluate(el => {
    const hit = [...document.querySelectorAll(':hover')].at(-1)
    return el.contains(hit) ? getComputedStyle(hit).cursor : 'fuori bersaglio'
  })
  assert.ok(value.includes('/cursor-' + gesture + '-') && value.includes(') 12 12,') &&
    !value.includes('blob:'), target + ' · ' + gesture + ' · ' + value)
}

async function catalog(page, theme) {
  await setTheme(page, theme)
  const entries = page.locator('.index-group a')
  const routes = await entries.evaluateAll(nodes => nodes.map(n => n.hash))
  assert.equal(new Set(routes).size, 50)
  await check(entries.first(), 'card')
  await page.mouse.move(2, 2)
  await page.waitForTimeout(45)
  const corner = () => page.evaluate(() => getComputedStyle(document.elementFromPoint(2, 2)).cursor)
  assert.match(await corner(), /blob:.*12 12, url\(".*cursor-rest-.*12 12, auto$/)
  await page.waitForTimeout(165)
  assert.match(await corner(), /^url\("[^"]+\/cursor-rest-.*12 12, auto$/)
  await check(page.locator('header a[href="#panoramica"]').first(), 'card')
  await check(page.locator('header a[href="#componenti"]').first(), 'link')
  const menu = page.locator('button[popovertarget="destinations"]')
  await check(menu, 'expand')
  await menu.click()
  await check(menu, 'collapse')
  await check(page.locator('#destinations a[target="_blank"]'), 'card')
  await page.keyboard.press('Escape')

  let count = 0
  for (const route of routes) {
    await page.goto(base + route)
    const guide = page.locator('article.' + route.split('/')[1] + '-guide')
    await guide.waitFor()
    const result = await guide.evaluate(root => {
      const bad = []
      const items = [...root.querySelectorAll('a,button,input,textarea,select,summary,label')]
        .filter(el => !el.closest('[inert]') && el.getClientRects().length)
      for (const el of items) {
        const css = getComputedStyle(el)
        const disabled = el.matches(':disabled,[aria-disabled="true"]') || el.control?.disabled
        const expected = el.matches('button.loruni-button[aria-busy="true"]:enabled') ? 'loading'
          : disabled ? 'disabled' : el.matches('input[type="range"]') ? 'drag'
          : el.matches('input:not([type="checkbox"],[type="radio"],[type="file"]),textarea') ? 'text'
          : el.matches('.collapse-trigger[aria-expanded="false"]') ? 'expand'
          : el.matches('.collapse-trigger[aria-expanded="true"]') ? 'collapse'
          : css.getPropertyValue('--gesture').trim().replace(/^button$/, 'hover')
        if (!expected || !css.cursor.includes('/cursor-' + expected + '-') || !css.cursor.includes(') 12 12,')) {
          bad.push([el.outerHTML.slice(0, 100), expected, css.cursor])
        }
      }
      return { bad, count: items.length }
    })
    assert.deepEqual(result.bad, [], route + ' ' + JSON.stringify(result.bad.slice(0, 4)))
    count += result.count
    if (!['#componenti/scroller', '#componenti/cursor', '#componenti/video'].includes(route)) {
      assert.equal(await page.locator('.smoke-field').count(), 0, route)
    }
  }
  console.log(theme, routes.length, 'guide,', count, 'controlli OK')
  await check(page.locator('.component-pages a').first(), 'card')
  const search = page.locator('.search-trigger')
  await check(search, 'next')
  await search.click()
  const input = page.locator('.studio-search input')
  await check(input, 'text')
  await check(page.locator('.studio-search a[href="#componenti/cursor/video"]'), 'link')
  await check(page.locator('.studio-search a[href="#componenti/button"]'), 'card')
  await page.keyboard.press('Escape')

  await page.goto(base + '#fondamenti/colori')
  await check(page.locator('main nav a[href="#fondamenti/tipografia"]'), 'card')
  assert.equal(await page.locator('.smoke-field').count(), 0)
  await page.goto(base + '#componenti/modal')
  const trigger = page.locator('.modal-guide button[aria-haspopup="dialog"]').first()
  await check(trigger, 'next')
  await trigger.click()
  const dialog = page.locator('dialog:modal')
  await check(dialog.getByRole('button', { name: 'Annulla' }), 'hover')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Rinomina la lista', exact: true }).click()
  const field = dialog.getByRole('textbox', { name: /Nome della lista/ })
  await check(field, 'text')
  await field.fill('')
  await check(dialog.getByRole('button', { name: 'Salva' }), 'disabled')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  await page.goto(base + '#componenti/button')
  const toggle = page.getByRole('button', { name: 'Mostra codice', exact: true }).first()
  await toggle.click()
  await check(page.locator('.studio-code pre:visible').first(), 'text')
  await page.goto(base + '#componenti')
}

async function media(page) {
  await page.goto(base + '#componenti/scroller')
  const lists = page.locator('.scroller-content')
  await lists.first().waitFor()
  assert.equal(await lists.count(), 5)
  for (let i = 0; i < 5; i++) {
    const list = lists.nth(i)
    const photo = list.locator('img').first()
    const large = [1, 2, 4].includes(i)
    assert.equal(await list.locator('.smoke-field').count(), large ? 6 : 0)
    await check(photo, 'image')
    const b = await photo.boundingBox()
    await page.mouse.down()
    await page.mouse.move(b.x + b.width * .8, b.y + b.height * .5, { steps: 6 })
    await page.waitForTimeout(50)
    const ink = await list.locator('.smoke-field').evaluateAll(nodes => nodes.map(canvas =>
      canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, j) => j % 4 === 3 && v > 8)))
    assert.deepEqual(ink, large ? [true, false, false, false, false, false] : [])
    await page.mouse.up()
  }
  await page.goto(base + '#componenti/video')
  const video = page.locator('video').first()
  await video.waitFor()
  await video.evaluate(el => { el.parentElement.style.width = '112px' })
  await check(video, 'play')
  const box = await video.boundingBox()
  assert.ok(box.width < 128 && box.height < 128)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .5, { steps: 5 })
  await page.waitForTimeout(60)
  assert.ok(await video.evaluate(el => {
    const canvas = el.parentElement.querySelector('canvas')
    return !canvas || !canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, j) => j % 4 === 3 && v)
  }))
  await page.mouse.move(0, 0)
  await page.mouse.up()
  console.log('Foto grandi, miniature e video piccolo OK')
}

try {
  const page = await open(1440)
  for (const theme of ['light', 'dark']) await catalog(page, theme)
  await media(page)
  const native = async p => {
    await p.waitForFunction(() => !document.querySelector('[data-cursor]'))
    assert.ok(await p.locator('html,header a,header button,main button').evaluateAll(nodes =>
      nodes.length > 3 && nodes.every(n => !getComputedStyle(n).cursor.includes('url('))))
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await native(page)
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' })
  await native(page)
  await page.emulateMedia({ forcedColors: 'none' })
  await check(page.locator('.search-trigger'), 'next')
  for (const width of [390, 320]) {
    const mobile = await open(width)
    await native(mobile)
    await mobile.locator('.index-group a[href="#componenti/button"]').tap()
    await mobile.locator('.button-guide').waitFor()
    await native(mobile)
    await mobile.close()
  }
  assert.deepEqual(errors, [])
  console.log('Studio Cursor PASS · due temi, ricerca, finestre, codice e preferenze')
} finally {
  await browser.close()
  await server?.close()
}
