import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4866, strictPort: true }, logLevel: 'error' })
const errors = []

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
      page.setDefaultTimeout(5000)
      page.on('pageerror', e => errors.push(e.message))
      await page.goto('http://127.0.0.1:4866/#componenti/input/segmenti')
      await setTheme(page, theme)
      const host = page.getByLabel('Sito web', { exact: true })
      const suffix = page.getByRole('combobox', { name: 'Estensione', exact: true })
      await host.waitFor()
      await page.evaluate(() => document.fonts.ready)
      page.on('request', r => { if (['document', 'xhr', 'fetch', 'ping'].includes(r.resourceType())) errors.push(r.resourceType()) })
      const enter = async value => {
        await suffix.fill(value)
        await suffix.press('Enter')
      }
      const initial = await suffix.boundingBox()
      await host.fill('aurora')
      await enter('CO.UK')
      assert.equal(await suffix.inputValue(), '.co.uk')
      assert.equal((await suffix.boundingBox()).width, initial.width)
      assert.ok(await suffix.evaluate(el => el.offsetWidth <= 96 && el.scrollWidth <= el.clientWidth &&
        el.parentElement.querySelector('button').offsetWidth === el.offsetHeight), 'Estensione compatta e leggibile')
      const full = 'a'.repeat(63)
      await enter(full)
      assert.equal(await suffix.inputValue(), '.' + full)
      await suffix.press('ArrowDown')
      const custom = page.getByRole('option', { name: '.' + full, exact: true })
      await custom.waitFor()
      assert.ok(await custom.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth))
      await suffix.press('Escape')
      for (const bad of ['q', full + 'x', '.a..uk', 'bad-.it', '-bad.it', 'a/b']) {
        await enter(bad)
        await suffix.press('Tab')
        assert.equal(await suffix.inputValue(), '.' + full, 'Ripristino dopo ' + bad)
      }
      await enter('es')
      assert.equal(await suffix.inputValue(), '.es')
      assert.equal(await host.inputValue(), 'aurora')
      assert.equal(await host.evaluate(el => el.maxLength), 250)
      for (const invalid of ['a..b', 'https://esempio', full + 'b', '-nome', 'nome-']) {
        await host.fill(invalid)
        await host.press('Tab')
        assert.ok(await host.evaluate(el => !el.validity.valid && el.ariaInvalid === 'true' &&
          el.ariaDescribedByElements.some(part => part.role === 'status' && part.innerText.length > 0)))
      }
      const limit = [full, full, full, 'b'.repeat(58)].join('.')
      assert.equal((limit + '.es').length, 253)
      await host.fill(limit)
      await host.press('End')
      await host.press('x')
      assert.equal(await host.inputValue(), limit)
      assert.ok(await host.evaluate(el => el.validity.valid && el.ariaInvalid !== 'true'))
      await enter('studio')
      assert.ok(await (async () => {
        const name = await host.inputValue()
        return name === limit && (await suffix.inputValue() === '.es' ||
          await host.evaluate(el => !el.validity.valid && el.ariaInvalid === 'true'))
      })(), 'Nessun dominio oltre i 253 caratteri né perdita del nome')
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.close()
      console.log(width, theme, 'Estensioni libere, limiti DNS e conservazione del nome OK')
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
