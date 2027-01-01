// Run with the local Playwright path after building Studio. Optional last argument is the deployed Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { openFoundations } from './foundations-nav.mjs'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })

// Check what readers see against the original stylesheet, independently of the copyable code.
function inspectColors() {
  const root = document.querySelector('link[href="/design-system.css"]').sheet
  const declarations = [...root.cssRules].find(rule => rule.selectorText === ':root').style
  const names = [...declarations].filter(name => name.startsWith('--colori-'))
  const issues = []
  const visible = el => el?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    el.offsetWidth > 0 && el.offsetHeight > 0 && el.getBoundingClientRect().right <= innerWidth
  const rgb = hex => 'rgb(' + hex.slice(1, 7).match(/../g).map(pair => parseInt(pair, 16)).join(', ') + ')'
  const hex = name => declarations.getPropertyValue(name).trim().slice(0, 7).toUpperCase()
  const labels = new Set()
  for (const chip of document.querySelectorAll('article .color-chip')) {
    const name = chip.style.backgroundColor.slice(4, -1)
    const raw = declarations.getPropertyValue(name).trim()
    const source = raw.startsWith('var(') ? raw.slice(4, -1) : name
    const code = chip.parentElement.querySelector('code')
    const text = chip.parentElement.innerText.toLowerCase().replace(/\s+/g, ' ')
    const role = name.replace(/^--colori-(semantici-(ui-status-\w+|brand|ui)|base-\w+)-/, '').replaceAll('-', ' ')
    if (!raw || !visible(chip) || !visible(code) || !text.includes(role) ||
      code.innerText !== hex(source) || getComputedStyle(chip).backgroundColor !== rgb(hex(source))) issues.push(name)
    if (source !== name && !text.includes(source.replace(/^--colori-base-(status-)?/, '').replaceAll('-', ' '))) {
      issues.push('origine ' + name)
    }
    labels.add(name)
    labels.add(source)
  }
  for (const name of names) if (!labels.has(name)) issues.push('manca ' + name)
  for (const [id, label] of Object.entries({ success: 'Confermato', error: 'Errore', warning: 'Attenzione', info: 'Informazione' })) {
    const badge = [...document.querySelectorAll('article .status-sample')].find(el => el.innerText === label)
    const prefix = '--colori-semantici-ui-status-' + id
    const color = part => rgb(hex(declarations.getPropertyValue(prefix + '-' + part).trim().slice(4, -1)))
    if (!visible(badge) || getComputedStyle(badge).backgroundColor !== color('background') ||
      getComputedStyle(badge).color !== color('foreground')) issues.push(label)
  }
  return { issues, count: names.length }
}

// Compare the real controls, including transitions in both directions.
async function interaction(page, toggle, touch) {
  const states = []
  async function capture(expanded) {
    await expectCode(toggle, expanded)
    states.push(await toggle.evaluate(button => {
      const panel = document.getElementById(button.getAttribute('aria-controls'))
      const arrow = getComputedStyle(button.querySelector('.floating-chevron'))
      const style = getComputedStyle(button)
      return {
        height: button.offsetHeight, padding: style.padding, font: style.font,
        background: style.backgroundColor, color: arrow.color, angle: parseFloat(arrow.rotate) || 0,
        transform: arrow.transform, rotation: arrow.transition, expansion: getComputedStyle(panel).transition,
        fade: getComputedStyle(panel.querySelector('.collapse-track')).transition,
      }
    }))
  }
  if (!touch) await page.mouse.move(0, 0)
  await capture(false)
  if (touch) await toggle.tap()
  else {
    await toggle.hover()
    await capture(false)
    assert.equal(states.at(-1).angle, 18)
    await page.mouse.down()
    await capture(false)
    assert.equal(states.at(-1).angle, 0)
    assert.notEqual(states.at(-1).color, states[0].color)
    await page.mouse.up()
  }
  await capture(true)
  assert.equal(states.at(-1).angle, 0)
  if (!touch) {
    await page.mouse.move(0, 0)
    await toggle.hover()
    await capture(true)
    assert.equal(states.at(-1).angle, -18)
    await page.mouse.move(0, 0)
    await capture(true)
    assert.equal(states.at(-1).angle, 0)
  }
  await toggle.press('Space')
  await capture(false)
  return states
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
    const activate = async el => touch ? el.tap() : el.press('Enter')
    const nav = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
    await page.goto(base + '#fondamenti')
    await nav.waitFor()
    if (touch) await openFoundations(page)
    assert.equal(await nav.getByRole('link').count(), 9)
    for (const theme of ['light', 'dark']) {
      if (touch && theme === 'dark') await openFoundations(page)
      await activate(nav.getByRole('link', { name: 'Colori', exact: true }))
      await page.waitForURL(base + '#fondamenti/colori')
      await setTheme(page, theme)
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await nav.locator('[aria-current=page]').innerText(), 'Colori')
      const article = page.locator('article')
      assert.equal(await article.locator('h1').innerText(), 'Colori')
      assert.equal(await article.locator('h2').last().innerText(), 'Buone pratiche')
      assert.ok(await article.getByText(/10%/).first().isVisible())
      assert.ok(await article.locator('img[src*="/brand/"]').first().evaluate(async img => {
        await img.decode()
        return img.checkVisibility({ opacityProperty: true }) && img.offsetWidth > 0 &&
          Math.abs(img.offsetWidth / img.offsetHeight - img.naturalWidth / img.naturalHeight) < 0.1
      }))
      const { issues, count } = await page.evaluate(inspectColors)
      assert.deepEqual(issues, [])
      assert.equal(count, 58)
      const toggles = article.getByRole('button', { name: 'Variabili CSS', exact: true })
      assert.equal(await toggles.count(), 6)
      assert.equal(await article.locator('summary, details').count(), 0)
      for (const toggle of await toggles.all()) await expectCode(toggle, false)
      await activate(toggles.first())
      await expectCode(toggles.first(), true)
      await activate(toggles.nth(1))
      await expectCode(toggles.nth(1), true)
      assert.equal(await article.locator('.collapse-panel:not([inert]) pre:visible').count(), 2)
      if (!touch) assert.ok(await toggles.nth(1).evaluate(el =>
        el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
      await toggles.nth(1).press('Space')
      await expectCode(toggles.nth(1), false)
      assert.equal(await article.locator('.collapse-panel:not([inert]) pre:visible').count(), 1)
      for (const size of ['100%', '200%', '100%']) {
        await page.evaluate(value => { document.documentElement.style.fontSize = value }, size)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + ' · ' + size)
      }
      await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
      assert.ok(await article.locator('.status-sample').evaluateAll(nodes =>
        nodes.length === 4 && nodes.every(el => el.checkVisibility() && getComputedStyle(el).color !== getComputedStyle(el).backgroundColor)))
      await toggles.first().press('Space')
      await expectCode(toggles.first(), false)
      assert.equal(await article.locator('.collapse-panel:not([inert])').count(), 0)
      await page.emulateMedia({ forcedColors: 'none', reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
      const colors = await interaction(page, toggles.first(), touch)
      await activate(article.getByRole('link', { name: 'Tipografia', exact: true }))
      await page.getByRole('heading', { name: 'Tipografia', level: 1 }).waitFor()
      assert.equal(await article.locator('summary, .color-chip, .status-sample, [id^="fondamenti/colori/"]').count(), 0)
      assert.deepEqual(await article.locator('h2').allTextContents(), ['Gerarchia', 'Instrument Serif', 'Arimo', 'Buone pratiche'])
      assert.equal(await article.locator('.documentation-practices[aria-labelledby="fondamenti/tipografia/guida"] dt:visible').count(), 4)
      const typePanels = article.locator('.loruni-collapse')
      assert.equal(await typePanels.count(), 3)
      for (const panel of await typePanels.all()) {
        await expectCode(panel.getByRole('button', { name: 'Variabili CSS', exact: true }), false)
      }
      await page.goto(base + '#componenti/button')
      await setTheme(page, theme)
      assert.deepEqual(colors, await interaction(page, codeToggle(article).first(), touch))
      await page.goto(base + '#fondamenti/tipografia')
      await page.getByRole('heading', { name: 'Tipografia', level: 1 }).waitFor()
      assert.deepEqual(errors, [])
      console.log(width, theme, count, 'colori, ruoli, stati, pannelli indipendenti, testo 200%, navigazione OK')
    }
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
