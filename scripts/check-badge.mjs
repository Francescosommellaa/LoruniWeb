import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { simulate } from './demo-actions.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4597, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4597/'
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['dimensioni', 'varianti', 'evidenza', 'icone', 'percorso', 'stato']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/badge-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'), '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

// Resolve both rgb() and color-mix() to the same sRGB scale.
function appearance(nodes) {
  const ctx = document.createElement('canvas').getContext('2d')
  function luminance(color) {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, n => n / 255)
      .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
    return .2126 * r + .7152 * g + .0722 * b
  }
  return nodes.map(el => {
    const css = getComputedStyle(el)
    const fg = luminance(css.color)
    const bg = luminance(css.backgroundColor)
    const box = el.getBoundingClientRect()
    return {
      fill: css.backgroundColor, contrast: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05),
      visible: el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && box.left >= 0 &&
        box.right <= innerWidth && el.scrollWidth <= el.clientWidth && el.offsetHeight >= 20 &&
        el.textContent.trim() && parseFloat(css.borderRadius) >= box.height / 2,
      static: el.tagName === 'SPAN' && el.tabIndex === -1 && !el.matches('[role], [href]') &&
        !el.querySelector('button, a, [tabindex]'),
    }
  })
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/badge"]')
  assert.equal(await link.count(), 1, 'Badge nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const guide = page.locator('article.component-documentation.badge-guide')
  const blocks = guide.locator('.component-example')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await guide.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    [...ids, 'guida'].map(id => 'componenti/badge/' + id))
  const badges = guide.locator('.loruni-badge')
  const samples = index => blocks.nth(index).locator('.loruni-badge')
  const action = blocks.last().getByRole('button', { name: 'Cambia stato' })
  const value = blocks.last().locator('output .loruni-badge')
  const advance = () => touch ? action.tap() : action.press('Enter')
  const moving = () => value.evaluate(el => el.getAnimations().length)
  const fills = []
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const colors = await badges.evaluateAll(appearance)
    assert.equal(colors.length, 20)
    assert.ok(colors.every(c => c.visible && c.static && c.contrast >= 4.5), JSON.stringify(colors))
    fills.push(colors.map(c => c.fill))
    for (const index of [0, 1]) {
      assert.deepEqual(await samples(index + 1).allInnerTexts(),
        ['Classico', 'Novità', 'In arrivo', 'Disponibile', 'In esaurimento', 'Esaurito'])
      assert.equal(new Set(fills.at(-1).slice(3 + index * 6, 3 + index * 6 + 6)).size, 6)
    }
    assert.ok(fills.at(-1).slice(3, 9).every((fill, i) => fill !== fills.at(-1)[i + 9]))
    assert.deepEqual(await samples(0).evaluateAll(nodes => nodes.map(el => el.offsetHeight)), [20, 24, 32])
    assert.deepEqual(await samples(3).evaluateAll(nodes => nodes.map(el => {
      const icon = el.querySelector('svg')
      const box = icon.getBoundingClientRect()
      return [icon.closest('[aria-hidden=true]') !== null && icon.checkVisibility({ opacityProperty: true }),
        box.width, Math.round(box.left - el.getBoundingClientRect().left)]
    })), [[true, 16, 8], [true, 16, 4], [true, 16, 8]])
    const route = blocks.nth(4).getByRole('link', { name: /Carta.*Novità/ })
    assert.equal(await route.locator('.loruni-badge').count(), 1)
    await simulate(route, a => touch ? a.tap() : a.press('Enter'))
    assert.equal(await value.innerText(), 'Disponibile')
    await advance()
    assert.equal(await value.innerText(), 'Esaurito')
    const frames = await value.evaluate(el => {
      const animations = el.getAnimations()
      return [.25, .75].map(t => {
        for (const a of animations) {
          a.pause()
          a.currentTime = a.effect.getTiming().duration * t
        }
        return getComputedStyle(el).backgroundColor
      })
    })
    assert.notEqual(frames[0], frames[1])
    assert.ok((await value.evaluateAll(appearance))[0].contrast >= 4.5)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await moving(), 0)
    await advance()
    assert.equal(await value.innerText(), 'Disponibile')
    assert.equal(await moving(), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await moving(), 0)
    await action.evaluate(button => { button.click(); button.click(); button.click() })
    assert.equal(await value.innerText(), 'Esaurito')
    await page.emulateMedia({ forcedColors: 'active' })
    assert.equal(await moving(), 0)
    await advance()
    assert.equal(await value.innerText(), 'Disponibile')
    assert.equal(await moving(), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(await moving(), 0)
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Badge\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      sources.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  assert.notDeepEqual(fills[0], fills[1])
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.nth(1)).press('Enter')
  await blocks.nth(1).getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.nth(1).getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Badge, 6 esempi, temi, contrasto, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    try { await check(...size) } catch (error) {
      console.error(size, error)
      process.exitCode = 1
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
