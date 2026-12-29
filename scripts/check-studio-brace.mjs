import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4694, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4694/'
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
after(async () => { await browser.close(); await server?.close() })

// Inspect the rendered scrollbars, including implicit overflow on dialogs and popovers.
function bars(root) {
  return [root, ...root.querySelectorAll('*')].flatMap(el => {
    const css = getComputedStyle(el)
    if (el !== document.documentElement && ![css.overflowX, css.overflowY].some(v => v === 'auto' || v === 'scroll')) return []
    if (css.scrollbarWidth === 'none' || !el.getClientRects().length) return []
    if (el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight) return []
    return [{
      name: el.tagName + '.' + el.className,
      thumb: getComputedStyle(el, '::-webkit-scrollbar-thumb').backgroundColor,
      track: getComputedStyle(el, '::-webkit-scrollbar-track-piece').backgroundColor,
      width: getComputedStyle(el, '::-webkit-scrollbar').width,
    }]
  })
}

const accent = 'rgb(231, 69, 29)'
const track = { light: 'rgb(229, 229, 229)', dark: 'rgb(69, 69, 72)' }

async function visit(t, width, height, theme, route) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width === 320, reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  t.after(() => page.close())
  await page.goto(base + route)
  await setTheme(page, theme)
  await page.mouse.move(0, 0)
  return page
}

for (const theme of ['light', 'dark']) {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    test('Pagine e codice · ' + theme + ' · ' + width, async t => {
      const page = await visit(t, width, height, theme, '#componenti')
      const links = selector => page.locator(selector).evaluateAll(nodes => nodes.map(a => [a.hash, a.innerText.trim()]))
      const components = await links('main a[href^="#componenti/"]')
      await page.goto(base + '#fondamenti')
      await page.locator('main nav').first().waitFor()
      const topics = await links('main nav a[href^="#fondamenti/"]')
      assert.ok(components.length >= 49 && topics.length >= 9)
      const routes = [['#panoramica', 'Design System'], ['#componenti', 'Componenti'], ...topics, ...components]
      const issues = new Set()
      let count = 0
      for (const [hash, name] of routes) {
        await page.goto(base + hash)
        await page.waitForFunction(title => document.title.split(' · ')[0] === title, name)
        await page.getByRole('button', { name: 'Mostra codice', exact: true }).evaluateAll(nodes => {
          for (const node of nodes) if (node.getAttribute('aria-expanded') === 'false') node.click()
        })
        await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        })
        for (const bar of await page.locator('html').evaluate(bars)) {
          count++
          if (bar.thumb !== accent || (bar.name === 'PRE.brace' && bar.track !== track[theme])) {
            issues.add(hash + ' ' + bar.name + ' ' + bar.thumb + ' / ' + bar.track)
          }
        }
      }
      console.log(routes.length, 'pagine,', count, 'barre')
      assert.ok(count > routes.length)
      assert.deepEqual([...issues], [])
    })
  }

  for (const [label, width, height, zoom, selector] of [
    ['Cerca', 390, 420, 100, 'header .search-trigger'],
    ['Cerca ingrandita', 640, 180, 200, 'header .search-trigger'],
    ['Cerca un cocktail', 390, 150, 100, 'button[aria-label="Cerca un cocktail"]'],
    ['Menu Studio', 390, 150, 100, 'header .floating-trigger'],
  ]) {
    test(label + ' · ' + theme, async t => {
      const page = await visit(t, width, height, theme, '#componenti/action-button')
      await page.evaluate(n => { document.documentElement.style.fontSize = n + '%' }, zoom)
      const trigger = page.locator(selector)
      await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      const box = () => page.locator('main').boundingBox()
      const before = await box()
      await trigger.click()
      const panel = page.locator('dialog[open], #destinations:popover-open')
      await panel.waitFor()
      const menu = label === 'Menu Studio'
      const list = await panel.evaluate(bars)
      assert.equal(list.length, 1, JSON.stringify(list))
      assert.equal(list[0].thumb, accent)
      assert.equal(list[0].track, track[menu ? 'light' : theme])
      assert.equal(list[0].width, (3 * zoom / 100) + 'px')
      assert.deepEqual(await box(), before)
      assert.ok(await panel.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight))
      const last = panel.locator(menu ? 'a' : label === 'Cerca un cocktail' ? '.action-choices button' : '.search-results a').last()
      await last.focus()
      assert.ok(await last.evaluate(el => {
        const r = el.getBoundingClientRect()
        return el === document.activeElement && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      }))
      await page.keyboard.press('Escape')
      await panel.waitFor({ state: 'hidden' })
      assert.deepEqual(await box(), before)
    })
  }
}
