import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { writeFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4492, strictPort: true }, logLevel: 'error' })
const base = 'http://127.0.0.1:4492/#componenti/action-button'

async function examples(article, page) {
  const files = []
  try {
    for (const section of await article.locator('.component-example').all()) {
      const toggle = codeToggle(section)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const source = await section.locator('pre code').innerText()
      assert.match(source, /<ActionButton /)
      await section.locator('.studio-code button').press('Enter')
      assert.equal(await page.evaluate(() => window.copies.pop()), source)
      await toggle.press('Space')
      await expectCode(toggle, false)
      const file = 'src/example-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function motion(page, button) {
  await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const result = await button.evaluate(async el => {
    const panel = document.getElementById(el.getAttribute('aria-controls'))
    const line = el.querySelector('svg path')
    const read = () => [getComputedStyle(line).transform, getComputedStyle(panel).transform]
    const initial = read()
    el.click()
    await Promise.resolve()
    const transitions = panel.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition)
    const timings = transitions.map(a => [a.transitionProperty, a.effect.getTiming().duration, a.effect.getTiming().delay])
    for (const a of [...transitions, ...line.getAnimations()]) {
      a.pause()
      a.currentTime = 105
    }
    const middle = read()
    el.click()
    await Promise.resolve()
    const closed = read()
    const inert = panel.inert
    el.click()
    await Promise.resolve()
    return { initial, timings, middle, closed, reopened: read(), inert }
  })
  assert.ok(result.timings.some(([name, time]) => name === 'transform' && time === 270))
  assert.ok(result.timings.some(([name, time, delay]) => name === 'opacity' && time === 145 && delay === 65))
  assert.notEqual(result.initial[0], result.middle[0])
  assert.notEqual(result.middle[1], 'none')
  assert.deepEqual(result.closed, result.middle)
  assert.deepEqual(result.reopened, result.middle)
  assert.ok(result.inert)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const animations = () => button.evaluate(el =>
    document.getElementById(el.getAttribute('aria-controls')).getAnimations({ subtree: true }).length)
  assert.equal(await animations(), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await animations(), 0)
  await page.keyboard.press('Escape')
  await page.locator('.action-popup').waitFor({ state: 'hidden' })
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    window.copies = []
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copies.push(text)
    } } })
  })
  await page.goto(base)
  await page.locator('main h1').waitFor()
  assert.equal(await page.locator('main h1').innerText(), 'Action Button')
  const article = page.locator('article.action-button-guide')
  const section = id => article.locator('section[aria-labelledby="componenti/action-button/' + id + '"]')
  const demo = id => section(id).locator('.action-demo')
  const buttons = id => demo(id).locator('.loruni-button[data-icon-only]')
  const hit = el => touch ? el.tap() : el.click()
  assert.equal(await article.locator('.component-example').count(), 13)
  assert.equal(await section('back-to-top').locator('.back-to-top').count(), 1)
  assert.equal(await article.locator('.example-frame > .loruni-collapse .collapse-trigger .floating-chevron:visible').count(), 13)
  assert.equal(await article.locator('.action-collapse').count(), 0)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    assert.deepEqual(await buttons('dimensioni').evaluateAll(nodes => nodes.map(el => {
      const icon = el.querySelector('.button-glyph svg')
      return [el.offsetWidth, el.offsetHeight, icon.getBoundingClientRect().width, !!el.ariaLabel,
        icon.checkVisibility({ opacityProperty: true })]
    })), [32, 40, 48].map((n, i) => [touch ? 48 : n, touch ? 48 : n, 16 + 4 * i, true, true]))
    for (const group of ['varianti', 'disabled']) {
      assert.deepEqual(await buttons(group).evaluateAll(nodes => nodes.map(b => [b.dataset.variant, b.disabled])),
        ['primary', 'secondary', 'outline', 'ghost'].map(v => [v, group === 'disabled']))
    }
    assert.equal(await demo('attesa').locator('button[aria-disabled=true][aria-busy=true] .button-shaker:visible').count(), 3)
    const copy = buttons('copia')
    await copy.press('Enter')
    await demo('copia').locator('button[data-confirmed][aria-disabled=true]').waitFor()
    await copy.press('Space')
    assert.ok(await copy.evaluate(el => el === document.activeElement))
    assert.deepEqual(await page.evaluate(() => window.copies.splice(0)), ['LUNA-24'])
    await demo('copia').locator('button[data-confirmed]').waitFor({ state: 'detached' })
    await page.evaluate(() => { window.deny = true })
    await hit(copy)
    await demo('copia').getByText(/manualmente/).waitFor()
    assert.equal(await copy.getAttribute('data-confirmed'), null)
    await page.evaluate(() => { window.deny = false })
    for (const id of ['menu', 'dots-menu']) {
      const toggle = buttons(id).first()
      const target = page.locator('[id="' + await toggle.getAttribute('aria-controls') + '"]')
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
      await toggle.press('Enter')
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
      await target.waitFor()
      await toggle.press('Space')
      await target.waitFor({ state: 'hidden' })
      await hit(toggle)
      await target.waitFor()
      await hit(toggle)
      await target.waitFor({ state: 'hidden' })
    }
    const dots = buttons('dots-menu')
    const popup = demo('dots-menu').locator('.action-popup')
    const choices = popup.getByRole('button')
    await dots.press('ArrowDown')
    await popup.locator('button:focus').waitFor()
    assert.ok(await choices.first().evaluate(el => el === document.activeElement))
    await page.keyboard.press('ArrowDown')
    assert.ok(await choices.last().evaluate(el => el === document.activeElement))
    await page.keyboard.press('Escape')
    assert.ok(await dots.evaluate(el => el === document.activeElement))
    assert.ok(await popup.evaluate(el => el.inert && !el.matches(':popover-open')))
    await dots.press('Enter')
    await popup.locator('button:focus').waitFor()
    await page.keyboard.press('Enter')
    assert.ok(await dots.evaluate(el => el === document.activeElement))
    assert.equal(await demo('dots-menu').locator('output').innerText(), theme === 'light' ? 'Luna · Preferito' : 'Luna')
    const rail = demo('scorrimento').getByRole('region')
    assert.deepEqual(await rail.evaluate(el => [
      getComputedStyle(el).scrollbarWidth, el.offsetWidth - el.clientWidth, el.offsetHeight - el.clientHeight,
      el.scrollWidth > el.clientWidth, el.scrollHeight === el.clientHeight,
    ]), ['none', 0, 0, true, true], 'Luna scorre solo in orizzontale, senza barre né ingombri')
    const [left, right] = await buttons('scorrimento').all()
    assert.ok(await left.isDisabled())
    await hit(right)
    await page.waitForFunction(el => el.scrollLeft > 0, await rail.elementHandle())
    await left.press('Enter')
    await page.waitForFunction(el => el.scrollLeft === 0, await rail.elementHandle())
    await right.press('Enter')
    await page.waitForFunction(el => el.scrollLeft > 0, await rail.elementHandle())
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(el => el.scrollLeft === el.clientWidth, await rail.elementHandle())
    await left.press('Enter')
    assert.equal(await rail.evaluate(el => el.scrollLeft), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const menu = buttons('menu').first()
    await menu.evaluate(el => {
      el.click()
      void getComputedStyle(el.querySelector('svg path')).transform
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await menu.evaluate(el => el.querySelector('svg').getAnimations({ subtree: true }).length), 0)
    await menu.press('Space')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await menu.evaluate(el => el.querySelector('svg').getAnimations({ subtree: true }).length), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(page.url(), base)
  }
  await motion(page, buttons('dots-menu'))
  await examples(article, page)
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'Action Button · due temi, stati, copia, comandi, movimento ridotto OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
