import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4732, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4732/'
const browser = await chromium.launch({ channel: 'chrome' })

function inspect(scale) {
  const bar = document.querySelector('header')
  const bounds = bar.getBoundingClientRect()
  const links = [...bar.querySelectorAll('nav a')]
  const items = [...bar.querySelectorAll('.identity img, .floating-trigger, .choice-switch label, .search-trigger'), ...links]
  const problems = []
  const root = document.documentElement
  if (root.scrollWidth > innerWidth) problems.push(['documento', root.scrollWidth])
  if (bar.scrollWidth > bar.clientWidth) problems.push(['testata', bar.scrollWidth, bar.clientWidth])
  if (items.length !== 9 || links.length !== 3) problems.push('comandi mancanti')
  if (bounds.top !== 0 || bounds.bottom > innerHeight) problems.push(['posizione', bounds.top, bounds.bottom])
  if (scale === 100 && bounds.height !== (innerWidth <= 640 ? 104 : 64)) problems.push(['altezza', bounds.height])
  for (const [i, el] of items.entries()) {
    const rect = el.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !el.contains(hit) ||
        rect.left < bounds.left - .01 || rect.right > bounds.right + .01 ||
        rect.width < 24 || rect.height < 20 || el.scrollWidth > el.clientWidth) {
      problems.push(['area', i, rect.left, rect.right])
    }
    for (const other of items.slice(i + 1)) {
      const r = other.getBoundingClientRect()
      if (Math.min(rect.right, r.right) > Math.max(rect.left, r.left) &&
          Math.min(rect.bottom, r.bottom) > Math.max(rect.top, r.top)) problems.push(['sovrapposizione', i, items.indexOf(other)])
    }
  }
  for (const link of links) {
    const text = document.createRange()
    text.selectNodeContents(link)
    if (text.getClientRects().length !== 1 || parseFloat(getComputedStyle(link).fontSize) !== 14 * scale / 100) {
      problems.push(['testo', link.textContent])
    }
  }
  const active = bar.querySelector('nav [aria-current="page"]').getBoundingClientRect()
  const line = bar.querySelector('.indicator').getBoundingClientRect()
  if (Math.abs(active.left - line.left) >= 1 || Math.abs(active.right - line.right) >= 1 ||
      line.height < 2 || line.bottom > active.bottom || line.top < active.top) problems.push('indicatore')
  return problems
}

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  const visit = async route => {
    await page.goto(base + '#componenti/' + route)
    await page.locator('article.' + route + '-guide').waitFor()
    await page.evaluate(() => document.fonts.ready)
  }
  await visit('choicebox')
  await setTheme(page, theme)
  for (const route of ['choicebox', 'button']) {
    await visit(route)
    for (const scale of [100, 125, 150, 175, 200, 100, 200]) {
      await page.evaluate(n => { document.documentElement.style.fontSize = n + '%' }, scale)
      assert.deepEqual(await page.evaluate(inspect, scale), [], [route, width, theme, scale + '%'].join(' · '))
    }
  }
  const header = page.locator('header')
  const open = async button => touch ? button.tap() : button.press('Enter')
  const menu = page.locator('#destinations')
  await open(header.locator('.floating-trigger'))
  await menu.waitFor()
  const site = menu.getByRole('link', { name: 'Sito web (nuova scheda)', exact: true })
  assert.ok(await site.isVisible())
  assert.ok(await site.locator('svg.lucide-arrow-up-right').isVisible())
  assert.equal(await site.getAttribute('href'), 'https://loruni.it/')
  assert.equal(await site.getAttribute('target'), '_blank')
  assert.ok(await site.evaluate(a => a.relList.contains('noopener') && a.relList.contains('noreferrer') && !a.relList.contains('opener')))
  assert.equal(await menu.locator('a[href="#panoramica"]').getAttribute('target'), null)
  assert.ok(await menu.evaluate(el => {
    const box = el.getBoundingClientRect()
    return box.x >= 0 && box.right <= innerWidth && box.bottom <= innerHeight && el.scrollWidth <= el.clientWidth
  }))
  await page.keyboard.press('Escape')
  await menu.waitFor({ state: 'hidden' })
  const search = header.getByRole('button', { name: 'Cerca', exact: true })
  await open(search)
  const dialog = page.getByRole('dialog', { name: 'Cerca nello Studio' })
  await dialog.getByRole('searchbox').fill('Button caricamento')
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth &&
    el.querySelector('.search-results').scrollWidth <= el.querySelector('.search-results').clientWidth))
  await page.keyboard.press('Enter')
  await page.waitForURL('**/#componenti/button/loading')
  const anchor = page.locator('h2:focus')
  await anchor.waitFor()
  assert.ok((await anchor.boundingBox()).y >= (await header.boundingBox()).height, 'titolo coperto')
  for (const route of ['fondamenti', 'panoramica', 'componenti']) {
    await open(header.locator('a[href="#' + route + '"]').last())
    await header.locator('nav [aria-current="page"][href="#' + route + '"]').waitFor()
    if (route === 'panoramica') {
      const topics = page.locator('.gallery a')
      await topics.first().waitFor()
      assert.equal(await topics.locator('svg.lucide-arrow-right').count(), await topics.count())
      assert.equal(await page.locator('.gallery a:is([target], :has(.lucide-arrow-up-right))').count(), 0)
    }
    const active = header.locator('nav [aria-current="page"]')
    const line = await header.locator('.indicator').boundingBox()
    const box = await active.boundingBox()
    assert.ok(line.y >= box.y && line.y + line.height <= box.y + box.height && Math.abs(line.x - box.x) < 1)
  }
  await visit('choicebox')
  const other = theme === 'dark' ? 'light' : 'dark'
  const option = header.locator('input[value=' + other + ']')
  if (touch) await option.tap()
  else await header.locator('input:checked').press(theme === 'dark' ? 'ArrowLeft' : 'ArrowRight')
  assert.ok(await option.isChecked())
  assert.deepEqual(await page.evaluate(inspect, 200), [])
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, '· 100–200%, menu, ricerca, ancora, sezioni e tema OK')
}

// Inspect the very first layout after text enlargement, before resize handlers can intervene.
async function zoomDuringSlide() {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 } })
  await page.goto(base + '#componenti/choicebox')
  const nav = page.locator('header nav')
  await nav.waitFor()
  await page.evaluate(() => document.fonts.ready)
  const choose = async section => {
    const link = nav.locator('a[href="#' + section + '"]')
    await link.press('Enter')
    await nav.locator('a[href="#' + section + '"][aria-current]').waitFor()
  }
  const frame = time => nav.locator('.indicator').evaluate((el, t) => {
    const animation = el.getAnimations()[0]
    animation.pause()
    animation.currentTime = t
    return el.getBoundingClientRect().y
  }, time)
  await choose('panoramica')
  await frame(200)
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  assert.deepEqual(await page.evaluate(inspect, 200), [])
  await choose('componenti')
  const middle = await frame(200)
  const row = await nav.locator('a').nth(1).boundingBox()
  assert.ok(middle > row.y && middle < row.y + row.height)
  await choose('panoramica')
  assert.ok(Math.abs(await frame(0) - middle) < 1)
  await page.evaluate(() => { document.documentElement.style.fontSize = '100%' })
  assert.deepEqual(await page.evaluate(inspect, 100), [])
  await page.close()
  console.log('Cambio di scala e inversione durante il movimento OK')
}

try {
  await zoomDuringSlide()
  const edge = await browser.newPage({ viewport: { width: 641, height: 740 } })
  await edge.goto(base + '#componenti/choicebox')
  await edge.locator('header nav').waitFor()
  await edge.evaluate(() => document.fonts.ready)
  await edge.evaluate(() => { document.documentElement.style.fontSize = '174%' })
  assert.deepEqual(await edge.evaluate(inspect, 174), [])
  await edge.close()
  for (const size of [[1440, 960], [390, 844], [320, 740], [1024, 768], [768, 1024], [641, 740], [640, 740], [568, 320]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
