// Run after the Studio build with a Playwright path and an optional Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })

function measure(scale) {
  document.documentElement.style.fontSize = scale * 100 + '%'
  const levels = [...document.querySelectorAll('article .material-grid figure')]
  const style = el => getComputedStyle(el)
  const samples = levels.map(el => el.querySelector('.material-stage span'))
  const card = document.querySelector('.material-medium .tooltip-anchor').closest('.material-medium')
  const visible = el => {
    const rect = el.getBoundingClientRect()
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && rect.height > 0 &&
      rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth && el.scrollWidth <= el.clientWidth
  }
  const styles = samples.map(style)
  const shadows = styles.map(s => s.boxShadow)
  const offsets = shadows.map(s => Math.max(0, ...[...s.matchAll(/0px (\d+)px \d+px/g)].map(m => Number(m[1]))))
  return {
    classes: levels.map((el, i) => {
      const code = el.querySelector('figcaption code').innerText
      if (!samples[i].classList.contains(code)) throw Error(code)
      return code
    }),
    radius: styles.map(s => parseFloat(s.borderRadius)),
    fits: document.documentElement.scrollWidth <= innerWidth && [card, card.querySelector('button'), ...levels,
      ...samples, ...document.querySelectorAll('.material-grid figcaption > *')].every(visible),
    surfaces: styles.every(s => s.borderTopWidth === '1px' && s.backgroundColor !== 'rgba(0, 0, 0, 0)'),
    base: shadows[0], shadows: new Set(shadows).size, offsets,
    sameCard: style(card).boxShadow === shadows[2] && style(card).borderRadius === styles[2].borderRadius,
  }
}

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) {
      if (window.deny) throw Error('denied')
      window.written = text
    } } })
  })
  const activate = el => touch ? el.tap() : el.press('Enter')
  await page.goto(base + '#fondamenti/materiali')
  const article = page.locator('article')
  await article.getByRole('heading', { name: 'Materiali', level: 1 }).waitFor()
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  await article.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
  assert.deepEqual(await article.locator('h2').allTextContents(),
    ['Scheda e suggerimento', 'Superficie', 'Fluttuante', 'Buone pratiche'])
  assert.equal(await article.locator('.documentation-practices dt:visible').count(), 4)
  for (const scale of [2, 1]) {
    assert.deepEqual(await page.evaluate(measure, scale), {
      classes: ['base', 'small', 'medium', 'large', 'tooltip', 'menu', 'modal', 'fullscreen'].map(id => 'material-' + id),
      radius: [8, 8, 12, 16, 8, 16, 16, 24].map(r => r * scale),
      fits: true, surfaces: true, base: 'none', shadows: 8, offsets: [0, 1, 4, 6, 8, 12, 18, 28], sameCard: true,
    })
  }
  const trigger = article.getByRole('button', { name: 'Ingredienti', exact: true })
  const tip = article.locator('.loruni-tooltip.material-tooltip:popover-open')
  await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  if (touch) await trigger.tap()
  else {
    await article.getByRole('button', { name: 'Variabili CSS', exact: true }).first().focus()
    await page.keyboard.press('Shift+Tab')
  }
  await tip.waitFor()
  assert.equal(await tip.getAttribute('id'), await trigger.getAttribute('aria-describedby'))
  assert.ok(await tip.evaluate(async el => {
    await Promise.all(el.getAnimations().map(a => a.finished))
    const b = el.getBoundingClientRect()
    const text = el.closest('.material-medium').firstElementChild.getBoundingClientRect()
    const clear = b.bottom <= text.top || b.top >= text.bottom || b.right <= text.left || b.left >= text.right
    return clear && el.innerText.includes('pompelmo rosa') && getComputedStyle(el).boxShadow ===
      getComputedStyle(document.querySelector('.material-grid .material-tooltip')).boxShadow &&
      b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight &&
      el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
  }))
  if (touch) await trigger.tap()
  else {
    await page.keyboard.press('Escape')
    assert.ok(await trigger.evaluate(el => el.matches(':focus-visible')))
  }
  await tip.waitFor({ state: 'hidden' })
  const groups = await page.evaluate(() => {
    const sheet = document.querySelector('link[href="/design-system.css"]').sheet
    const root = [...sheet.cssRules].find(r => r.selectorText === ':root').style
    return [['m', 'l'], ['m', 'l', 'xl'], ['m', 'xl', '2xl']].map((radii, i) =>
      ['--dimensions-border-default', ...radii.map(r => '--dimensions-radius-' + r),
        i === 2 ? '--effect-shadow-high' : '--effect-shadow-low'].map(name => [name, root.getPropertyValue(name).trim()]))
  })
  const blocks = article.locator('.component-example')
  const toggles = article.getByRole('button', { name: 'Variabili CSS', exact: true })
  assert.equal(await toggles.count(), 3)
  assert.equal(await blocks.count(), 3)
  for (const [index, section] of (await blocks.all()).entries()) {
    const toggle = toggles.nth(index)
    await expectCode(toggle, false)
    await activate(toggle)
    await expectCode(toggle, true)
    const source = await section.locator('pre code[data-language=css]').innerText()
    const expected = groups[index]
    assert.equal(source, [':root {', ...expected.map(([k, v]) => '  ' + k + ': ' + v + ';'), '}'].join('\n'))
    const copy = section.getByRole('button', { name: /^Copia codice/ })
    await activate(copy)
    await copy.locator('.lucide-check').waitFor()
    assert.equal(await page.evaluate(() => window.written), source)
    await copy.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
  }
  await expectCode(toggles.first(), true)
  await toggles.first().press('Space')
  await expectCode(toggles.first(), false)
  await expectCode(toggles.last(), true)
  await page.evaluate(() => { window.deny = true })
  const copy = blocks.last().getByRole('button', { name: /^Copia codice/ })
  await activate(copy)
  await blocks.last().getByText(/Copia manualmente/).waitFor()
  assert.ok(await copy.locator('.lucide-check').isHidden())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await activate(article.getByRole('link', { name: 'Dimensioni', exact: true }))
  await article.getByRole('heading', { name: 'Dimensioni', level: 1 }).waitFor()
  assert.equal(await article.locator('.material-grid, .tooltip-anchor, [id^="fondamenti/materiali/"]').count(), 0)
  assert.deepEqual(errors, [])
  console.log(width, theme, 'scheda, Tooltip, 8 materiali al 100% e 200%, pannelli, copia e Dimensioni OK')
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
