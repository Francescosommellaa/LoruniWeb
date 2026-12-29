import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4596, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'tema', 'dimensioni', 'etichetta', 'disabled']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/switch-guide-' + randomUUID() + '.tsx'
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

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto('http://127.0.0.1:4596/#componenti/switch')
  const guide = page.locator('article.component-documentation.switch-guide')
  const blocks = guide.locator('.component-example')
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/switch/' + id))
  assert.ok(await guide.getByRole('heading', { name: 'Buone pratiche' }).isVisible())
  const hit = el => touch ? el.tap() : el.click()
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    assert.equal(await guide.locator('form, h3').count(), 0)
    const disabled = blocks.nth(4)
    assert.equal(await disabled.getByRole('switch').count(), 2)
    assert.equal(await disabled.getByRole('switch', { disabled: true }).count(), 2)
    const partial = disabled.getByRole('radiogroup')
    assert.equal(await partial.count(), 1)
    const choices = partial.getByRole('radio')
    assert.deepEqual(await choices.evaluateAll(nodes => nodes.map(n => [n.disabled, n.checked])),
      [[false, true], [true, false], [false, false]])
    await partial.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const blocked = await choices.nth(1).boundingBox()
    const x = blocked.x + blocked.width / 2
    const y = blocked.y + blocked.height / 2
    if (touch) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
    assert.ok(await choices.first().isChecked())
    assert.equal(await partial.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    await choices.first().press('ArrowRight')
    assert.ok(await choices.last().isChecked())
    await choices.last().press('ArrowLeft')
    assert.ok(await choices.first().isChecked())
    await hit(choices.last())
    assert.ok(await choices.last().isChecked())
    await hit(choices.first())
    assert.ok(await choices.first().isChecked())
    const sizes = blocks.nth(2)
    assert.equal(await sizes.getByRole('switch').count(), 8)
    for (const name of ['Compact', 'Default', 'Touch', 'Large']) {
      for (const suffix of ['', ', inizialmente On']) {
        const input = sizes.getByRole('switch', { name: name + suffix, exact: true })
        assert.ok(await input.isVisible())
        assert.ok(await input.evaluate(el => {
          const caption = el.labels[0].lastElementChild
          return caption.offsetWidth <= 1 && caption.offsetHeight <= 1 && getComputedStyle(caption).clipPath !== 'none'
        }), name)
      }
    }
    const header = page.locator('header input[type=radio]:checked')
    const before = await page.evaluate(() => Object.entries(localStorage))
    const sample = blocks.nth(1).getByRole('radiogroup', { name: 'Tema' })
    const radios = sample.getByRole('radio')
    assert.equal(await radios.count(), 3)
    for (const index of [1, 2, 0]) {
      await hit(radios.nth(index))
      await sample.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished.catch(() => {}))))
      const disk = await sample.locator('.switch-thumb').boundingBox()
      const target = await radios.nth(index).boundingBox()
      assert.ok(Math.abs(disk.x + disk.width / 2 - target.x - target.width / 2) < 1)
      assert.ok(await radios.nth(index).isChecked())
      assert.equal(await header.inputValue(), theme)
      assert.equal(await page.locator('html').getAttribute('data-surface'), theme)
      assert.deepEqual(await page.evaluate(() => Object.entries(localStorage)), before)
    }
    await radios.first().press('ArrowRight')
    assert.ok(await radios.nth(1).isChecked())
    await radios.nth(1).press('ArrowLeft')
    assert.ok(await radios.first().isChecked())

    const preview = blocks.nth(3)
    const trigger = preview.getByRole('switch', { name: 'Anteprima della carta' })
    const shaker = preview.locator('.loruni-shaker')
    await hit(trigger)
    await shaker.waitFor()
    assert.ok(await shaker.isVisible())
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await shaker.evaluate(el => el.getAnimations().length), 0)
    await hit(trigger)
    assert.equal(await shaker.count(), 0)
    await hit(trigger)
    await preview.getByText('Carta della sera · 12 cocktail', { exact: true }).waitFor()
    assert.equal(await shaker.count(), 0)
    await hit(trigger)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<(?:Theme)?Switch\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      sources.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
  }
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Switch, 5 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
