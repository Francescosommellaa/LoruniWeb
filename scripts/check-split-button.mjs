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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4587, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'allineamento', 'icona', 'prefisso', 'disabled']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/split-button-' + randomUUID() + '.tsx'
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
  await page.goto('http://127.0.0.1:4587/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/split-button"]')
  assert.equal(await link.count(), 1, 'Split Button nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.split-button-guide .component-example')
  await blocks.first().waitFor()
  await page.locator('.split-button-guide').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/split-button/' + id))
  const hit = el => touch ? el.tap() : el.click()
  const focused = el => el.evaluate(node => node === document.activeElement)
  const groups = blocks.locator('.split-button')
  const actions = groups.locator(':scope > button:first-child')
  const trigger = groups.first().locator('button[aria-expanded]')
  const popup = blocks.first().locator('.action-popup[id="' + await trigger.getAttribute('aria-controls') + '"]')
  const options = popup.getByRole('button')
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.querySelectorAll('.split-button').length)), [6, 2, 1, 6, 2])
    assert.equal(await actions.count(), 17)
    assert.equal(await groups.locator(':scope > button:first-child:enabled').count(), 15)
    const blocked = blocks.nth(4)
    const controls = blocked.locator('.split-button > button')
    assert.deepEqual(await controls.evaluateAll(nodes => nodes.map(b => [b.dataset.variant, b.disabled])),
      [['primary', true], ['primary', true], ['secondary', true], ['secondary', true]])
    const previous = codeToggle(blocks.nth(3))
    await previous.focus()
    await page.keyboard.press('Tab')
    assert.ok(await focused(codeToggle(blocked)))
    await page.keyboard.press('Shift+Tab')
    assert.ok(await focused(previous))
    for (const button of await controls.all()) {
      await button.scrollIntoViewIfNeeded()
      const box = await button.boundingBox()
      const x = box.x + box.width / 2, y = box.y + box.height / 2
      const state = () => button.evaluate(el => {
        const css = getComputedStyle(el)
        return [css.color, css.backgroundColor, css.transform, css.scale, el.getAttribute('aria-expanded')]
      })
      const before = await state()
      if (touch) await page.touchscreen.tap(x, y)
      else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.waitForTimeout(170)
        assert.deepEqual(await state(), before)
        await page.mouse.up()
        await page.mouse.move(1, 1)
      }
      assert.deepEqual(await state(), before)
      assert.ok(!await focused(button))
      assert.equal(await blocked.locator('.action-popup:popover-open').count(), 0)
      assert.equal(await blocked.locator('output').textContent(), '')
    }
    assert.equal(await blocks.nth(2).getByRole('button', { name: 'Copia pagina', exact: true }).count(), 1)
    assert.equal(await blocks.nth(3).locator('.split-button > button:first-child svg').count(), 6)
    assert.ok(await groups.evaluateAll((nodes, touch) => nodes.every(group => {
      const [action, toggle] = group.querySelectorAll(':scope > button')
      const a = action.getBoundingClientRect()
      const b = toggle.getBoundingClientRect()
      const icon = toggle.querySelector('svg')
      return action.type === 'button' && toggle.type === 'button' &&
        a.right === b.left && a.height === b.height && b.height === b.width &&
        a.height === (touch ? 48 : { small: 32, medium: 40, large: 48 }[action.dataset.size]) &&
        a.left >= 0 && b.right <= innerWidth && toggle.getAttribute('aria-label')?.trim() &&
        icon.checkVisibility({ opacityProperty: true }) && icon.getBoundingClientRect().width > 0
    }), touch))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const result = blocks.first().locator('output')
    const before = await result.textContent()
    await hit(actions.first())
    assert.notEqual(await result.textContent(), before)
    assert.match(await result.textContent(), /Salva/)
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
    const saved = await result.textContent()
    await trigger.press('ArrowDown')
    await popup.locator('button:focus').waitFor()
    assert.ok(await focused(options.first()))
    assert.equal(await options.first().innerText(), await actions.first().innerText())
    assert.equal(await result.textContent(), saved)
    await page.keyboard.press('End')
    assert.ok(await focused(options.last()))
    await page.keyboard.press('ArrowDown')
    assert.ok(await focused(options.first()))
    await page.keyboard.press('Escape')
    assert.ok(await focused(trigger))
    assert.ok(await popup.evaluate(el => el.inert && !el.matches(':popover-open')))
    await trigger.press('ArrowUp')
    await popup.locator('button:focus').waitFor()
    assert.ok(await focused(options.last()))
    await page.keyboard.press('Home')
    await page.keyboard.press('Space')
    assert.ok(await focused(trigger))
    assert.notEqual(await result.textContent(), saved)
    assert.match(await result.textContent(), /Salva/)
    await hit(trigger)
    await popup.locator('button:focus').waitFor()
    const label = await options.last().innerText()
    await hit(options.last())
    assert.ok((await result.textContent()).includes(label))
    assert.ok(await focused(trigger))
    assert.equal(await actions.first().innerText(), 'Salva')
    for (const [i, edge] of ['left', 'right'].entries()) {
      const group = groups.nth(6 + i)
      const toggle = group.locator('button[aria-expanded]')
      await hit(toggle)
      const panel = blocks.nth(1).locator('.action-popup:popover-open')
      await panel.locator('button:focus').waitFor()
      assert.ok(await group.evaluate(async (el, edge) => {
        const panel = document.getElementById(el.lastElementChild.getAttribute('aria-controls'))
        await Promise.all(panel.getAnimations().map(a => a.finished))
        const b = panel.getBoundingClientRect()
        return panel.checkVisibility({ opacityProperty: true }) && b.left >= 0 && b.right <= innerWidth &&
          b.top >= 0 && b.bottom <= innerHeight && Math.abs(b[edge] - el.getBoundingClientRect()[edge]) <= 1
      }, edge), edge)
      await hit(blocks.nth(1).locator('h2'))
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    }
    await trigger.scrollIntoViewIfNeeded()
    await trigger.press('Enter')
    await popup.locator('button:focus').waitFor()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.ok(await popup.evaluate(el => getComputedStyle(el).transform === 'none' && el.matches(':popover-open')))
    assert.equal(await trigger.locator('svg').evaluate(el => getComputedStyle(el).transitionDuration), '0s')
    await page.keyboard.press('Escape')
    assert.ok(await popup.isHidden())
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(new URL(page.url()).hash, '#componenti/split-button')
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<SplitButton\b/)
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
  console.log(width, 'px · SplitButton, 5 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
