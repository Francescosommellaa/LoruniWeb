import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4626, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4626/'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(code) {
  const file = 'src/avatar-' + randomUUID() + '.tsx'
  writeFileSync(file, code, { flag: 'wx' })
  try {
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'),
      '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck', '--target', 'es2023',
      '--module', 'esnext', '--moduleResolution', 'bundler', '--jsx', 'react-jsx',
      '--types', 'vite/client', file], { stdio: 'inherit' })
  } finally {
    unlinkSync(file)
  }
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  await page.clock.install()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(base).origin) errors.push(r.url()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      window.copyAttempts = (window.copyAttempts ?? 0) + 1
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/avatar"]')
  assert.equal(await link.count(), 1, 'Avatar nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.avatar-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    ['componenti/avatar/foto', 'componenti/avatar/iniziali', 'componenti/avatar/recensione', 'componenti/avatar/valutazione'])
  const portrait = blocks.first().locator('.loruni-avatar')
  const photo = portrait.locator('img')
  const action = blocks.first().getByRole('button', { name: /^(Mostra|Nascondi) foto$/ })
  const toggle = () => touch ? action.tap() : action.press('Enter')
  const settled = async () => portrait.evaluate(async node => {
    await Promise.all(node.getAnimations({ subtree: true }).map(a => a.finished))
  })
  const visible = el => el.evaluate(n => n.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
  const letters = portrait.getByText('EM', { exact: true })
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    await page.locator('article.avatar-guide').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    await photo.evaluate(img => img.decode())
    await settled()
    assert.ok(await visible(photo))
    assert.ok(!await visible(letters))
    assert.equal(await photo.evaluate(img => getComputedStyle(img).objectFit), 'cover')
    assert.equal(await blocks.first().getByRole('img').count(), 0)
    assert.ok(await visible(blocks.first().getByText('Elena Mori', { exact: true })))
    const standalone = blocks.nth(1).getByRole('img')
    assert.deepEqual(await standalone.evaluateAll(nodes => nodes.map(n => [n.getAttribute('aria-label'), n.innerText])),
      [['Luca', 'L'], ['Èlia De Rosa', 'ÈR']])
    const review = blocks.nth(2).locator('.example-row')
    const summary = blocks.nth(3).locator('.example-row')
    assert.ok(await visible(blocks.nth(2).getByText(/di fantasia/)))
    assert.ok(await visible(blocks.nth(3).getByText(/dati fittizi/)))
    assert.ok(await visible(review.getByText('Elena Mori', { exact: true })))
    assert.ok(await visible(review.locator('blockquote')))
    assert.match(await review.locator('blockquote').innerText(), /cocktail fresco e poco dolce.*basilico e lime/)
    assert.ok(await visible(summary.getByText('5,0', { exact: true })))
    assert.ok(await visible(summary.getByText('375 persone hanno valutato Loruni', { exact: true })))
    for (const [sample, count] of [[review, 1], [summary, 4]]) {
      const rating = sample.getByRole('img')
      assert.equal(await rating.getAttribute('aria-label'), '5 stelle su 5')
      const stars = rating.locator('svg')
      assert.equal(await stars.count(), 5)
      for (const star of await stars.all()) {
        assert.ok(await visible(star))
        assert.ok(await star.evaluate(n => n.getBoundingClientRect().width > 0 && getComputedStyle(n).fill !== 'none'))
      }
      const faces = sample.locator('.loruni-avatar img')
      assert.equal(await faces.count(), count)
      const sources = new Set()
      let previous
      for (const face of await faces.all()) {
        await face.evaluate(async img => {
          await img.decode()
          await Promise.all(img.getAnimations().map(a => a.finished))
        })
        assert.ok(await visible(face))
        sources.add(await face.evaluate(img => img.src))
        const box = await face.boundingBox()
        if (previous) {
          assert.equal(box.y, previous.y)
          assert.ok(box.x > previous.x + previous.width / 2 && box.x < previous.x + previous.width)
        }
        previous = box
      }
      assert.equal(sources.size, count)
    }
    for (const mark of await blocks.locator('.loruni-avatar').all()) {
      assert.ok(await visible(mark))
      assert.ok(await mark.evaluate(n => {
        const box = n.getBoundingClientRect()
        return box.width === 40 && box.height === 40 && box.left >= 0 && box.right <= innerWidth &&
          parseFloat(getComputedStyle(n).borderRadius) >= 20 && n.tabIndex === -1
      }))
    }
    await toggle()
    await settled()
    assert.ok(await visible(letters))
    assert.equal(await action.innerText(), 'Mostra foto')
    if (!touch) assert.ok(await action.evaluate(n => n.matches(':focus-visible')))
    // Sample the real CSS transition and interrupt it before completion.
    const halfway = await action.evaluate(button => {
      button.click()
      return new Promise(resolve => requestAnimationFrame(() => {
        const img = document.querySelector('.loruni-avatar img')
        const fade = img?.getAnimations().find(a => a.transitionProperty === 'opacity')
        if (!fade) return resolve(null)
        fade.pause()
        fade.currentTime = fade.effect.getTiming().duration / 2
        resolve([fade.effect.getTiming().duration, Number(getComputedStyle(img).opacity)])
      }))
    })
    assert.deepEqual(halfway, [210, 0.5])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.ok(await visible(photo))
    assert.ok(!await visible(letters))
    await toggle()
    assert.ok(await visible(letters))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await portrait.evaluate(n => n.getAnimations({ subtree: true }).length), 0)
    await page.emulateMedia({ forcedColors: 'active' })
    await toggle()
    assert.ok(await visible(photo))
    assert.equal(await portrait.evaluate(n => n.getAnimations({ subtree: true }).length), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    for (const block of await blocks.all()) {
      const trigger = codeToggle(block)
      await expectCode(trigger, false)
      await trigger.press('Enter')
      await expectCode(trigger, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Avatar\b/)
      const copy = block.getByRole('button', { name: /^Copia codice/ })
      await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
      await copy.press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      const attempts = await page.evaluate(() => window.copyAttempts)
      assert.equal(await copy.getAttribute('aria-disabled'), 'true')
      await page.clock.runFor(899)
      assert.equal(await copy.getAttribute('aria-disabled'), 'true')
      await copy.press('Enter')
      assert.equal(await page.evaluate(() => window.copyAttempts), attempts)
      await page.clock.runFor(1)
      await copy.and(page.locator(':not([aria-disabled="true"]):not([data-confirmed])')).waitFor()
      assert.ok(await copy.isEnabled())
      await page.clock.resume()
      if (width === 1440 && theme === 'light') compile(code)
      await trigger.press('Space')
      await expectCode(trigger, false)
    }
  }
  await codeToggle(blocks.first()).press('Enter')
  const copy = blocks.first().getByRole('button', { name: /^Copia codice/ })
  assert.ok(await copy.isEnabled())
  await page.evaluate(() => { window.deny = true })
  await copy.press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  // A local file with invalid image data must leave the initials readable.
  const source = await photo.evaluate(el => el.src)
  await page.route(source, route => route.fulfill({ contentType: 'image/webp', body: 'invalid' }))
  const response = page.waitForResponse(source)
  await page.reload()
  await response
  await page.waitForFunction(() => document.querySelector('.loruni-avatar img')?.complete)
  assert.ok(await visible(letters))
  assert.ok(!await visible(photo))
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Avatar, foto e iniziali, movimento, temi, codice e immagine non valida OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
