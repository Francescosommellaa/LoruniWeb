import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4636, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4636/'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(code) {
  const file = 'src/label-' + randomUUID() + '.tsx'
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
  const entries = page.locator('article a[href^="#componenti/"]')
  await entries.first().waitFor()
  const routes = await entries.evaluateAll(nodes => nodes.map(a => a.hash))
  const index = routes.indexOf('#componenti/text-input')
  assert.deepEqual(routes.slice(index, index + 3),
    ['#componenti/text-input', '#componenti/label', '#componenti/number-input'])
  const link = entries.nth(index + 1)
  if (touch) await link.tap()
  else await link.press('Enter')
  const article = page.locator('article.label-guide')
  await article.getByRole('heading', { level: 1, name: 'Label', exact: true }).waitFor()
  await article.evaluate(el => Promise.all([document.fonts.ready, ...el.getAnimations().map(a => a.finished)]))
  const blocks = article.locator('.component-example')
  assert.deepEqual(await article.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    ['base', 'campo', 'grafia', 'disabled', 'guida'].map(id => 'componenti/label/' + id))
  const field = blocks.nth(1).getByRole('textbox', { name: 'Nome del cocktail', exact: true })
  const mixed = blocks.nth(2).getByRole('textbox', { name: 'pH della miscela', exact: true })
  const pair = blocks.last().getByRole('textbox', { name: 'Guarnizione', exact: true })
  const labels = blocks.locator('label')
  const activate = el => touch ? el.tap() : el.click()
  const focused = el => el.evaluate(n => n.matches(':focus') && parseFloat(getComputedStyle(n).outlineWidth) >= 2)
  const requests = []
  page.on('request', r => {
    if (['document', 'xhr', 'fetch', 'ping'].includes(r.resourceType()) || new URL(r.url()).origin !== new URL(base).origin)
      requests.push(r.url())
  })

  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const sample = blocks.first().locator('.example-frame').getByText('Nome del cocktail', { exact: true })
    assert.ok(await sample.evaluate(n => n.tagName === 'SPAN' && n.tabIndex === -1))
    assert.equal(await labels.count(), 4)
    assert.equal(await pair.count(), 2)
    assert.ok(await mixed.evaluate(n => n.required))
    assert.ok(await pair.first().isEnabled() && await pair.last().isDisabled())
    assert.equal(await pair.last().inputValue(), 'Rosmarino')
    assert.equal(await labels.nth(1).innerText(), 'pH della miscela')
    for (const el of [sample, ...await labels.all()]) {
      assert.ok(await el.evaluate(n => {
        const s = getComputedStyle(n)
        const box = n.getBoundingClientRect()
        return n.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          box.width > 0 && box.left >= 0 && box.right <= innerWidth && s.fontFamily.includes('Arimo') &&
          s.fontWeight === '600' && s.fontSize === '14px' && s.lineHeight === '20px' && s.textTransform === 'none'
      }))
      const { ink, fill } = await paint(el)
      assert.ok(ratio(ink, fill) >= 4.5)
    }
    assert.notDeepEqual((await paint(labels.nth(2))).ink, (await paint(labels.last())).ink)
    for (const [i, control] of [field, mixed, pair.first(), pair.last()].entries()) {
      const label = labels.nth(i)
      assert.ok(await control.evaluate(n => n.labels.length === 1 && n.labels[0].control === n &&
        n.id && n.labels[0].htmlFor === n.id && n.getBoundingClientRect().height === 48))
      if (i === 3) {
        // Playwright's locator activation waits for the associated input to become enabled.
        await label.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
        const [x, y] = await label.evaluate(n => {
          const box = n.getBoundingClientRect()
          const point = [box.left + box.width / 2, box.top + box.height / 2]
          if (document.elementFromPoint(...point) !== n) throw Error('Etichetta coperta')
          return point
        })
        if (touch) await page.touchscreen.tap(x, y)
        else await page.mouse.click(x, y)
      } else await activate(label)
      assert.equal(await focused(control), i !== 3)
      assert.equal(await label.evaluate(n => n.matches(':focus') || n.getAnimations().length > 0), false)
    }
    assert.ok(await pair.last().evaluate(n => !n.matches(':focus') && n.getAnimations().length === 0))
    await pair.first().focus()
    await page.keyboard.press('Tab')
    assert.ok(await codeToggle(blocks.last()).evaluate(n => n.matches(':focus-visible')))

    // Interrupt the real focus pulse, then check that returning to motion does not replay it.
    await codeToggle(blocks.first()).focus()
    await field.evaluate(n => document.addEventListener('focusin', () => {
      n.getAnimations().find(a => a.animationName === 'impulso-soft')?.pause()
    }, { once: true }))
    await page.keyboard.press('Tab')
    assert.ok(await focused(field))
    assert.deepEqual(await field.evaluate(n => n.getAnimations().map(a => [a.animationName, a.effect.getTiming().duration])),
      [['impulso-soft', 220]])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => !document.querySelector('[data-impulso-soft]'))
    assert.ok(await focused(field))
    await field.fill('Luna')
    await activate(labels.nth(1))
    assert.ok(await focused(mixed))
    assert.equal(await mixed.evaluate(n => n.getAnimations().length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await mixed.evaluate(n => n.getAnimations().length), 0)
    assert.equal(await field.inputValue(), 'Luna')
    await page.emulateMedia({ forcedColors: 'active' })
    await activate(labels.first())
    assert.ok(await focused(field))
    assert.equal(await field.evaluate(n => n.getAnimations().length), 0)
    await page.emulateMedia({ forcedColors: 'none' })

    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<(Label|TextInput)\b/)
      const copy = block.getByRole('button', { name: /^Copia codice/ })
      await page.evaluate(() => { window.copied = null })
      await copy.press('Enter')
      await page.waitForFunction(() => window.copied !== null)
      assert.equal(await page.evaluate(() => window.copied), code)
      await copy.and(page.locator('[aria-disabled="true"]')).waitFor()
      await copy.and(page.locator(':not([aria-disabled="true"]):not([data-confirmed])')).waitFor()
      if (width === 1440 && theme === 'light') compile(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    assert.equal(await field.inputValue(), 'Luna')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await codeToggle(blocks.first()).press('Enter')
  await page.evaluate(() => { window.deny = true })
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.equal(page.url(), base + '#componenti/label')
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Label, associazione, grafia, Disabled, focus, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
