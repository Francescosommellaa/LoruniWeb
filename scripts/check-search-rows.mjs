import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { inkPixels } from './link-browser.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 54385, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, colorScheme: theme,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const expect = (ok, message) => { if (!ok) failures.push([width, theme, message]) }
  page.on('pageerror', e => failures.push(e.message))
  page.on('console', m => { if (m.type() === 'error') failures.push(m.text()) })
  await page.goto('http://127.0.0.1:54385/#componenti')
  await page.locator('.index-group').first().waitFor()
  await page.keyboard.press('Control+k')
  const results = page.locator('.search-results')
  const row = results.getByRole('link', { name: 'Panoramica', exact: true })
  await row.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  const groups = await results.locator('section').evaluateAll(sections => sections.map(section => {
    const heading = section.querySelector('h2')
    const links = [...section.querySelectorAll('a')]
    const icon = link => link.querySelector('svg[aria-hidden=true]')
    const shapes = new Set(links.map(a => icon(a)?.innerHTML))
    const previous = section.previousElementSibling
    return {
      title: heading.textContent,
      heading: parseFloat(getComputedStyle(heading).fontSize) > parseFloat(getComputedStyle(links[0]).fontSize),
      spacing: !previous || heading.getBoundingClientRect().top > previous.getBoundingClientRect().bottom,
      icons: shapes.size > 1 && links.every(a => icon(a)?.checkVisibility() && icon(a).getBoundingClientRect().width > 0 &&
        getComputedStyle(icon(a)).stroke === getComputedStyle(a).color && a.scrollWidth <= a.clientWidth + 1),
    }
  }))
  expect(groups.every(g => g.heading && g.spacing), 'titoli e distanza tra gruppi')
  expect(groups.every(g => g.icons), 'icone specifiche, visibili e allineate al testo in ogni gruppo')

  async function appearance(link) {
    await link.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    const colors = await paint(link)
    expect(await inkPixels(link, colors.ink) > 0, 'testo dipinto')
    expect(await inkPixels(link.locator('svg'), colors.ink) > 0, 'icona dipinta')
    return colors
  }
  const rest = await appearance(row)
  const full = theme === 'dark' ? [250, 250, 250] : [29, 29, 33]
  const muted = theme === 'dark' ? [69, 69, 72] : [189, 189, 190]
  expect(ratio(rest.ink, rest.fill) >= 4.5 && ratio(rest.ink, muted) >= 3, 'contrasto disponibile')
  const emphasized = state => ratio(state.ink, state.fill) > ratio(rest.ink, rest.fill) && state.ink.join() === full.join()
  if (!touch) {
    await row.hover()
    expect(emphasized(await appearance(row)), 'hover più evidente del riposo')
    await page.mouse.move(0, 0)
    assert.deepEqual(await appearance(row), rest)
  }
  await page.keyboard.press('ArrowDown')
  expect(emphasized(await appearance(row)) && await row.evaluate(a => a.matches(':focus-visible') &&
    getComputedStyle(a).outlineStyle === 'solid'), 'focus visibile e più evidente del riposo')
  await page.keyboard.press('ArrowUp')

  // The live catalog has no unavailable destinations. Exercise the disabled anchor contract in the same list.
  await row.evaluate(a => {
    const off = a.cloneNode(true)
    off.removeAttribute('href')
    off.setAttribute('role', 'link')
    off.setAttribute('aria-disabled', 'true')
    off.lastChild.textContent = 'Indisponibile'
    a.before(off)
  })
  const disabled = results.getByRole('link', { name: 'Indisponibile' })
  const inactive = await appearance(disabled)
  expect(inactive.ink.join() === muted.join(), 'Disabled sulla superficie locale')
  if (!touch) {
    await disabled.hover()
    expect(JSON.stringify(await appearance(disabled)) === JSON.stringify(inactive), 'Disabled immobile')
  }
  await disabled.locator('svg').dispatchEvent('click')
  expect(await results.isVisible(), 'Disabled non chiude Cerca')
  console.log(width, theme, 'riposo', rest.ink, 'Disabled', inactive.ink)
  await page.close()
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server.close()
}
