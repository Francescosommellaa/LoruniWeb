import { simulate } from './demo-actions.mjs'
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
  root: 'studio', preview: { host: '127.0.0.1', port: 4472, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4472/') + '#componenti/navigation-link'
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
  const guide = page.locator('article.component-documentation.navigation-link-guide')
  assert.ok(await guide.isVisible(), 'NavigationLink nel template condiviso')
  await page.evaluate(() => document.fonts.ready)
  const ids = ['dimensioni', 'varianti', 'icona', 'icone', 'larghezza', 'menu-verticale',
    'menu-orizzontale', 'direzioni', 'disabled', 'guida']
  const headings = guide.locator('h2')
  assert.deepEqual(await headings.allInnerTexts(), ['Dimensioni', 'Varianti', 'Solo icona', 'Prefisso e suffisso',
    'Larghezza completa', 'Menu verticale', 'Menu orizzontale', 'Precedente e successivo', 'Disabilitato', 'Buone pratiche'])
  assert.equal(await guide.locator('.components-link, [data-sample], .disabled-pair, .scia').count(), 0)
  assert.equal(await guide.locator(codePanel).locator('.collapse-trigger[aria-expanded=false]').count(), 9)
  const examples = guide.locator('.component-example')
  assert.equal(await examples.count(), 9)
  const bar = guide.locator('.navigation-horizontal nav')
  const directions = guide.locator('.navigation-directions a')
  const routes = links => links.evaluateAll(nodes => nodes.map(a => [a.rel, a.hash]))
  assert.deepEqual(await routes(page.locator('article + .component-pages a')),
    [['prev', '#componenti/link'], ['next', '#componenti/breadcrumbs']])
  assert.deepEqual(await routes(directions), [['prev', '#alba'], ['next', '#tramonto']])
  const checkCurrent = async (item = '#orari') => {
    assert.equal(await guide.locator('[aria-current]').count(), 2)
    assert.equal(await guide.locator('.navigation-preview nav [aria-current=page]').getAttribute('href'), '#orari')
    assert.equal(await bar.locator('[aria-current=page]').getAttribute('href'), item)
    assert.deepEqual(await bar.locator('a').allInnerTexts(), ['Carta', 'Eventi', 'Orari'])
    assert.ok(await bar.evaluate(nav => {
      const current = nav.querySelector('[aria-current]').getBoundingClientRect()
      const line = nav.querySelector('.indicator')
      const mark = line.getBoundingClientRect()
      return line.checkVisibility({ opacityProperty: true }) && mark.height >= 2 &&
        Math.abs(current.x - mark.x) < 1 && Math.abs(current.width - mark.width) < 1 &&
        getComputedStyle(line).backgroundColor === getComputedStyle(document.querySelector('header .indicator')).backgroundColor
    }))
  }
  const modules = []
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await checkCurrent()
    for (const [i, count] of [3, 3, 3, 6, 1, 3, 3, 2, 3].entries()) {
      const example = examples.nth(i)
      const links = example.locator('a.navigation-link')
      assert.equal(await links.count(), count, ids[i])
      for (const link of await links.all()) {
        assert.equal(await link.isDisabled(), i === 8)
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
      assert.match(code, /<NavigationLink /)
      if (i === 1 || i === 8) {
        assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => [a.dataset.variant, a.dataset.size])),
          ['primary', 'secondary', 'ghost'].map(v => [v, 'medium']))
        assert.equal(await links.locator('svg').count(), 0)
        assert.doesNotMatch(code, /icon=|lucide-react/)
        assert.equal(code.match(/ disabled/g)?.length ?? 0, i === 8 ? 3 : 0)
      }
      if (i === 0 || i === 2 || i === 3) {
        const sizes = ['small', 'medium', 'large']
        assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => a.dataset.size)), i === 3 ? sizes.concat(sizes) : sizes)
        for (const [index, item] of (await links.all()).entries()) {
          if (i === 2) {
            assert.equal(await item.getAttribute('aria-label'), 'Inizio')
            assert.ok(await item.evaluate(a => a.offsetHeight === a.offsetWidth && !a.innerText && !!a.querySelector('svg')))
          }
          if (i === 3) {
            const glyph = await item.locator('svg').boundingBox()
            const label = await item.locator('.button-content span:not(.button-glyph)').boundingBox()
            assert.ok(index < 3 ? glyph.x + glyph.width < label.x : glyph.x > label.x + label.width)
          }
        }
      }
      if (i === 4) assert.match(code, / fullWidth/)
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
  for (const id of ids) {
    await page.keyboard.press('Control+k')
    await page.locator('dialog[open] a[href="#componenti/navigation-link/' + id + '"]').press('Enter')
    await page.waitForURL(url + '/' + id)
    await guide.locator('h2[id="componenti/navigation-link/' + id + '"]:focus').waitFor()
    await checkCurrent()
  }
  await page.goBack()
  await page.waitForURL(url + '/disabled')
  await page.reload()
  const restored = guide.locator('h2[id="componenti/navigation-link/disabled"]:focus')
  async function checkRestoration() {
    await page.waitForURL(url + '/disabled')
    await restored.waitFor()
    // PageScroll restores the focused fragment on the first frame after fonts load.
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(resolve => requestAnimationFrame(resolve))
    })
    assert.ok(await restored.evaluate(heading => {
      const rect = heading.getBoundingClientRect()
      return rect.top >= 0 && rect.bottom <= innerHeight
    }), 'Disabilitato visibile e con focus al ritorno')
  }
  await checkRestoration()
  await checkCurrent()
  for (const [index, title] of ['Precedente', 'Successivo'].entries()) {
    const link = directions.nth(index)
    await link.evaluate(a => a.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const point = await link.evaluate((a, title) => {
      const label = document.getElementById(a.getAttribute('aria-describedby'))
      const rect = label.getBoundingClientRect()
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2
      if (label.innerText !== title || !label.checkVisibility() || document.elementFromPoint(x, y)?.closest('a') !== a)
        throw Error(title)
      return { x, y }
    }, title)
    const arrow = link.locator(index ? '.lucide-arrow-right' : '.lucide-arrow-left')
    assert.ok(await arrow.isVisible())
    if (!touch) {
      const start = await arrow.boundingBox()
      await page.mouse.move(point.x, point.y)
      await page.waitForTimeout(720)
      assert.equal((await arrow.boundingBox()).x - start.x, index ? 4 : -4)
      await simulate(link, () => page.mouse.click(point.x, point.y))
    } else await simulate(link, () => page.touchscreen.tap(point.x, point.y))
    await page.mouse.move(0, 0)
    await checkCurrent()
  }
  for (const hash of ['#carta', '#eventi', '#orari']) {
    await simulate(bar.locator('[href="' + hash + '"]'), a => touch ? a.tap() : a.click())
    await bar.locator('.indicator').evaluate(line => Promise.all(line.getAnimations().map(a => a.finished)))
    await checkCurrent(hash)
    assert.equal(await page.locator('header nav [aria-current]').getAttribute('href'), '#componenti')
  }
  for (const [selector, destination] of [['.component-pages [rel=prev]', 'componenti/link'],
    ['.component-pages [rel=next]', 'componenti/breadcrumbs'], ['header nav [href="#componenti"]', 'componenti']]) {
    await page.locator(selector).click()
    await page.waitForURL('**/#' + destination)
    await page.goBack()
    await guide.waitFor()
    await checkRestoration()
    await checkCurrent()
  }
  await page.evaluate(() => { window.deny = true })
  const first = codeToggle(examples.first())
  await first.press('Space')
  await expectCode(first, true)
  await examples.first().locator('.studio-code button').click()
  await examples.first().getByText(/copia manualmente/i).waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'NavigationLink · 9 demo, codice, 10 ancore, barra e direzioni OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
