import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4495, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const base = 'http://127.0.0.1:4495/#componenti/feedback'
const names = ['Base', 'In linea', 'Con Select', 'Con metadati', 'Con prefisso', 'Con suffisso']

async function examples(page, blocks) {
  const files = []
  try {
    for (const section of await blocks.all()) {
      const toggle = codeToggle(section)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const source = await section.locator('pre code').innerText()
      assert.match(source, /<Feedback /)
      await section.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), source)
      await toggle.press('Space')
      await expectCode(toggle, false)
      const file = 'src/feedback-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
  await page.evaluate(() => { window.deny = true })
  const last = blocks.last()
  await codeToggle(last).press('Enter')
  await expectCode(codeToggle(last), true)
  await last.locator('.studio-code button[data-confirmed]').waitFor({ state: 'detached' })
  await last.getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await last.getByText('Copia manualmente il codice qui sotto.').waitFor()
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => {
    if (r.method() !== 'GET' || ['fetch', 'xhr', 'ping'].includes(r.resourceType())) errors.push(r.resourceType())
  })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(base)
  assert.equal(await page.locator('main h1').innerText(), 'Feedback')
  const guide = page.locator('article.component-documentation')
  const blocks = guide.locator('.component-example')
  assert.deepEqual(await guide.locator('h2').allInnerTexts(), [...names, 'Buone pratiche'])
  const hit = el => touch ? el.tap() : el.click()
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    for (const [i, name] of names.entries()) {
      const demo = blocks.nth(i).locator('.example-row')
      const trigger = demo.getByRole('button', { name: 'Feedback', exact: true })
      const text = demo.getByRole('textbox')
      const send = demo.getByRole('button', { name: 'Invia' })
      if (i !== 1) {
        assert.ok(await text.isHidden())
        await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        if (i >= 4) assert.ok(await trigger.locator('svg image').evaluate(async (el, prefix) => {
          const asset = new Image()
          asset.src = el.href.baseVal
          await asset.decode()
          const box = el.getBoundingClientRect()
          const button = el.closest('button').getBoundingClientRect()
          return asset.naturalWidth > 0 && box.width > 0 && box.height > 0 &&
            el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
            (box.left + box.width / 2 < button.left + button.width / 2) === prefix
        }, i === 4))
        if (touch) await hit(trigger)
        else await trigger.press('Enter')
        await demo.locator('[role=dialog]:popover-open').waitFor()
      }
      await text.waitFor()
      await demo.evaluate(el => Promise.all([...el.querySelectorAll('form, [role=dialog]')].flatMap(n => n.getAnimations().map(a => a.finished))))
      const choices = demo.getByRole('radio')
      assert.equal(await choices.count(), 4)
      assert.ok(await choices.evaluateAll((els, size) => els.every(el => {
        const face = el.parentElement.querySelector('svg')
        return el.ariaLabel && el.offsetWidth >= size && face.getBoundingClientRect().width > 0 &&
          face.checkVisibility({ opacityProperty: true })
      }), touch ? 48 : 40), name)
      assert.equal(await text.inputValue(), '')
      assert.ok(await send.isDisabled())
      await text.fill('  ')
      assert.ok(await send.isDisabled())
      await text.fill('<prova> & testo')
      if (i === 2) {
        assert.ok(await send.isDisabled())
        const topic = demo.getByRole('combobox')
        await hit(topic)
        await page.keyboard.press('Escape')
        assert.ok(await text.isVisible())
        await hit(topic)
        await hit(demo.getByRole('option').first())
      }
      await hit(choices.first())
      await page.keyboard.press('ArrowRight')
      assert.ok(await choices.nth(1).isChecked())
      if (i !== 1) {
        await page.keyboard.press('Escape')
        await demo.locator(':popover-open').waitFor({ state: 'detached' })
        assert.ok(await trigger.evaluate(el => el === document.activeElement))
        await trigger.press('Space')
        await text.waitFor()
        assert.equal(await text.inputValue(), '<prova> & testo')
        assert.ok(await choices.nth(1).isChecked())
      }
      await hit(send)
      if (i === 1) {
        assert.equal(await text.inputValue(), '')
        await demo.getByText(/Grazie/).waitFor()
      } else {
        await demo.locator(':popover-open').waitFor({ state: 'detached' })
        assert.ok(await trigger.evaluate(el => el === document.activeElement))
      }
      assert.equal(page.url(), base)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    console.log(width, theme, 'sei varianti, bozza, scelte, focus e invio locale OK')
  }
  await examples(page, blocks)
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
