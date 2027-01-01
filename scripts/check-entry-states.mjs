// Run after both builds with the local Playwright path.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { settledRow } from './painted-row.mjs'
import { openFoundations, openFoundationsForTap } from './foundations-nav.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const studio = await serve('studio', 4390)
const site = await serve('.', 4391)
const groups = {
  'Azioni e navigazione': ['Button', 'Link', 'NavigationLink', 'Breadcrumbs', 'Action Button', 'Split Button', 'Switch'],
  'Campi di input': ['Input', 'Label', 'Number Input', 'Textarea', 'Destructive Confirmation Input', 'Select', 'Combobox', 'MultiSelect', 'Filtri',
    'Date Picker', 'Time Picker', 'Checkbox', 'Radio Button', 'Choicebox', 'Slider', 'RangeSlider', 'File Upload', 'Feedback', 'Fieldset'],
  'Elementi visivi ed effetti': ['Toast', 'Error', 'Banner', 'Tooltip', 'Collapse', 'Mostra altro', 'Misura', 'Progress Bar', 'Griglia', 'Scroller', 'Separatore', 'Modal', 'Foglio', 'Destructive Action Modal', 'Skeleton', 'Empty State', 'Shaker', 'Badge', 'Icon Circle', 'Status Dot', 'Avatar', 'Video', 'Brace', 'Cursor & Smoke Effect'],
}

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  async function open(path, selector) {
    await page.goto((path.startsWith('#') ? 'http://127.0.0.1:4390/' : 'http://127.0.0.1:4391/') + path)
    const rows = page.locator(selector)
    await rows.first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await rows.evaluateAll(nodes => document.documentElement.scrollWidth <= innerWidth &&
      nodes.every(el => [getComputedStyle(el), getComputedStyle(el, '::after')].every(style =>
        style.borderTopWidth === '0px' && style.borderBottomWidth === '0px'))), path + ' · divisori o overflow')
    return rows
  }
  async function states(rows, centerPrivacyLink = false, movingFill = false) {
    const first = rows.first()
    await rows.nth(1).focus()
    await page.keyboard.press('Shift+Tab')
    assert.ok(await first.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
    await page.keyboard.press('Tab')
    if (width < 700) return
    if (centerPrivacyLink) {
      // Center the settled link. During legal-enter its moving parent can trigger another scroll on hover.
      await page.evaluate(() => Promise.all(document.getAnimations()
        .filter(animation => animation.animationName === 'legal-enter').map(animation => animation.finished)))
      await first.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    }
    const appearance = async () => {
      await first.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
      const fill = movingFill ? await settledRow(first) : null
      return first.evaluate((el, pixel) => [pixel ?? getComputedStyle(el).backgroundColor, el.offsetWidth, el.offsetHeight,
        getComputedStyle(el).borderRadius, getComputedStyle(el).paddingInlineStart], fill)
    }
    const rest = await appearance()
    await first.hover()
    const hover = await appearance()
    await page.mouse.down()
    if (centerPrivacyLink) assert.ok(await first.evaluate(el => el.matches(':active')), 'pressione sulla prima voce Privacy')
    const active = await appearance()
    assert.equal(new Set([rest[0], hover[0], active[0]]).size, 3)
    for (const state of [hover, active]) assert.deepEqual(state.slice(1), rest.slice(1))
    await page.mouse.move(0, 0)
    await page.mouse.up()
    assert.deepEqual(await appearance(), rest)
  }
  const entries = await open('#componenti', 'article .next')
  // During enter, fractional translations affect viewport coordinates, not layout.
  const heights = await entries.evaluateAll(async rows => {
    const article = rows[0].closest('article')
    const samples = new Set()
    while (article.getAnimations().some(animation => animation.playState === 'running')) {
      for (const row of rows) samples.add(getComputedStyle(row).height)
      await new Promise(resolve => requestAnimationFrame(resolve))
    }
    return [...samples]
  })
  for (const height of heights) assert.equal(height, '48px')
  assert.deepEqual(await page.locator('article h2').allTextContents(), Object.keys(groups))
  for (const [heading, names] of Object.entries(groups)) {
    const section = page.locator('article section').filter({ has: page.getByRole('heading', { name: heading, exact: true }) })
    assert.deepEqual(await section.getByRole('link').allInnerTexts(), names)
  }
  assert.equal(await page.locator('article a').count(), 50)
  assert.ok(await entries.evaluateAll(nodes => new Set(nodes.map(a => a.hash)).size === 50 && nodes.every(a => {
    const rect = a.getBoundingClientRect()
    const icon = a.querySelector('svg')
    return a.hash.startsWith('#componenti/') && a.checkVisibility({ opacityProperty: true }) && icon.checkVisibility({ opacityProperty: true }) &&
      rect.height === 48 && getComputedStyle(a).borderRadius === '12px' &&
      rect.right - icon.getBoundingClientRect().right === 16 && a.scrollWidth <= a.clientWidth
  })))
  await states(entries)
  await page.getByRole('link', { name: 'Fondamenti', exact: true }).click()
  const foundations = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
  if (width < 700) await openFoundationsForTap(page)
  for (const [id, name] of [['raggi', 'Raggi e bordi'], ['materiali', 'Materiali'], ['dimensioni', 'Dimensioni']]) {
    const link = foundations.getByRole('link', { name, exact: true })
    if (width < 700) await link.tap()
    else await link.press('Enter')
    await page.getByRole('heading', { level: 1, name, exact: true }).waitFor()
    assert.equal(new URL(page.url()).hash, '#fondamenti/' + id)
    if (width < 700) await openFoundationsForTap(page)
    assert.equal(await link.getAttribute('aria-current'), 'page')
  }
  await open('#fondamenti/spaziature', '.scale > div')
  if (width < 700) await openFoundations(page)
  await states(page.locator('.reader nav a'), false, true)
  await open('#fondamenti/tipografia', '.specimen')
  const panels = await open('#fondamenti/colori', 'article .loruni-collapse[data-size=small] .collapse-trigger')
  assert.deepEqual(await panels.allInnerTexts(), Array(6).fill('Variabili CSS'))
  await panels.first().click()
  await open('#fondamenti/colori', '.collapse-trigger[aria-expanded=true] + .collapse-panel:not([inert]) .variable')
  await open('#componenti/button', '.button-sizes, .button-variants [role=group], .documentation-practices dl div, .button-loading-icon, .button-disabled [data-example=disabled], .component-pages')
  await open('#componenti/input', '.input-guide .documentation-practices dt, .input-guide .documentation-practices dd')
  await open('#componenti/brace', '.brace-study li')
  await open('', '.bar-profile')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await states(await open('privacy-policy', '.legal-toc a'), true)
  await open('cookie-policy', '.legal-table td')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · gruppi, geometria, stati, focus e divisori OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await studio.close()
  await site.close()
}
