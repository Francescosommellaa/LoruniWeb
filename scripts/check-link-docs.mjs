import { setTheme } from './studio-theme.mjs'
import { codePanel, codeToggle, expectCode } from './studio-code-panel.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { writeFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4437, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4437/') + '#componenti/link'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(modules) {
  const files = []
  try {
    for (const code of modules) {
      const file = 'src/example-' + randomUUID() + '.tsx'
      writeFileSync(file, code, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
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
  // Check exact writes and denial without touching the user's clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText(text) {
      if (window.deny) return Promise.reject(new Error('denied'))
      window.written = text
      return Promise.resolve()
    } } })
  })
  await page.goto(url)
  await page.locator('article h1').waitFor()
  const guide = page.locator('article.component-documentation.link-guide')
  assert.ok(await guide.isVisible(), 'Link nel template di Button')
  assert.equal(await guide.locator('.components-link, [data-sample], .link-options, a[href^="#"]').count(), 0)
  const headings = guide.locator('h2')
  assert.deepEqual(await headings.allInnerTexts(),
    ['Varianti', 'Prefisso e suffisso', 'Nel testo', 'Nuova scheda', 'Disabilitato', 'Buone pratiche'])
  const examples = guide.locator('.component-example')
  assert.equal(await examples.count(), 5)
  assert.equal(await guide.locator(codePanel).locator('.collapse-trigger[aria-expanded=false]').count(), 5)
  assert.deepEqual(await page.locator('.component-pages a').evaluateAll(nodes => nodes.map(a => [a.rel, a.hash])),
    [['prev', '#componenti/button'], ['next', '#componenti/navigation-link']])
  const modules = []
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    for (const [i, count] of [2, 2, 1, 1, 2].entries()) {
      const example = examples.nth(i)
      const links = example.locator('a.loruni-link')
      assert.equal(await links.count(), count)
      for (const link of await links.all()) {
        assert.ok(await link.isVisible())
        assert.equal(await link.isDisabled(), i === 4)
        assert.ok(await link.evaluate(a => a.checkVisibility({ opacityProperty: true }) &&
          a.getBoundingClientRect().left >= 0 && a.getBoundingClientRect().right <= innerWidth))
      }
      const trigger = codeToggle(example)
      assert.equal(await trigger.innerText(), 'Mostra codice')
      await expectCode(trigger, false)
      const toggle = () => touch ? trigger.tap() : trigger.press(theme === 'light' ? 'Enter' : 'Space')
      await toggle()
      await expectCode(trigger, true)
      const code = await example.locator('pre code').innerText()
      assert.equal(code.match(/<Link /g)?.length, count)
      for (const link of await links.all()) assert.ok(code.includes(await link.innerText()))
      if (i === 0 || i === 4) {
        assert.equal(await links.locator('svg').count(), 0)
        assert.equal(await links.locator('.scia[data-underlined]').count(), 1)
        assert.deepEqual(await links.allInnerTexts(), ['Font CSS', 'Dimensioni CSS'])
        assert.doesNotMatch(code, /icon=| inline|target=|lucide-react/)
        assert.equal(code.match(/ underlined/g)?.length, 1)
      }
      if (i === 1) {
        for (const [index, item] of (await links.all()).entries()) {
          const icon = item.locator('svg')
          assert.ok(await icon.isVisible())
          const glyph = await icon.boundingBox()
          const label = await item.locator('.scia').boundingBox()
          const correct = (x, width) => index === 0 ? x + width < label.x : x > label.x + label.width
          assert.ok(correct(glyph.x, glyph.width))
          assert.equal(correct(label.x, glyph.width), false)
          assert.equal(await item.locator('.link-hit').count(), 1)
        }
        assert.match(code, /iconPosition="start"/)
      }
      if (i === 2) assert.match(code, / inline/)
      if (i === 3) assert.match(code, /target="_blank"/)
      if (i === 4) assert.equal(code.match(/ disabled/g)?.length, count)
      await page.evaluate(() => { window.written = null })
      const copy = example.locator('.studio-code button')
      await copy.click()
      await copy.locator('.lucide-check').waitFor()
      assert.equal(await page.evaluate(() => window.written), code)
      if (theme === 'light') modules.push(code)
      else assert.equal(code, modules[i])
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await toggle()
      await expectCode(trigger, false)
    }
  }
  if (width === 1440) compile(modules)
  for (const id of ['varianti', 'icone', 'testo', 'nuova-scheda', 'disabled', 'guida']) {
    await page.keyboard.press('Control+k')
    await page.locator('dialog[open] a[href="#componenti/link/' + id + '"]').press('Enter')
    await page.waitForURL(url + '/' + id)
    await guide.locator('h2[id="componenti/link/' + id + '"]:focus').waitFor()
  }
  await page.goBack()
  await page.waitForURL(url + '/disabled')
  await page.reload()
  await guide.locator('h2[id="componenti/link/disabled"]:focus').waitFor()
  await page.evaluate(() => { window.deny = true })
  const first = codeToggle(examples.first())
  await first.press('Space')
  await expectCode(first, true)
  await examples.first().locator('.studio-code button').click()
  await examples.first().getByText(/copia manualmente/i).waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'Link · 5 demo, codice, 6 ancore e direzioni OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
