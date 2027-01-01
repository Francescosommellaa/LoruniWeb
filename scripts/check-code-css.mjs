import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codePanel, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4431, strictPort: true }, logLevel: 'error',
})
const origin = process.argv[3] || 'http://127.0.0.1:4431/'
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(() => {
    window.writes = 0
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) {
      window.writes++
      if (window.deny) throw Error('denied')
      window.written = text
    } } })
  })
  for (const [topic, count] of [['colori', 6], ['gradienti', 3]]) {
    await page.goto(origin + '#fondamenti/' + topic)
    const colors = topic === 'colori'
    const groups = page.locator(colors ? 'article ' + codePanel : 'article details')
    const trigger = group => colors ? group.getByRole('button', { name: 'Variabili CSS', exact: true }) : group.locator('summary')
    if (colors) await page.getByRole('heading', { name: 'Colori', level: 1 }).waitFor()
    else await groups.first().waitFor()
    assert.equal(await groups.count(), count)
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      const found = []
      for (const group of await groups.all()) {
        const toggle = trigger(group)
        const code = group.locator('pre code[data-language=css]')
        if (colors) await expectCode(toggle, false)
        else assert.equal(await group.getAttribute('open'), null)
        await toggle.press('Enter')
        if (colors) await expectCode(toggle, true)
        assert.ok(await code.isVisible(), topic + ' · blocco Code visibile')
        const source = await code.innerText()
        assert.ok(await code.locator('[data-syntax=prop]').first().isVisible())
        const lines = source.split('\n')
        assert.equal(await group.locator('.code-lines').innerText(), lines.map((_, i) => i + 1).join('\n'))
        await page.evaluate(() => { window.written = null })
        const copy = group.getByRole('button', { name: /^Copia codice/ })
        if (width < 700) await copy.tap()
        else await copy.press('Enter')
        await copy.locator('.lucide-check').waitFor()
        assert.equal(await page.evaluate(() => window.written), source)
        const writes = await page.evaluate(() => window.writes)
        assert.equal(await copy.getAttribute('aria-disabled'), 'true')
        await copy.press('Enter')
        assert.equal(await page.evaluate(() => window.writes), writes)
        await copy.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
        assert.ok(await copy.isEnabled())
        found.push(...await page.evaluate(text => {
          const sheet = new CSSStyleSheet()
          sheet.replaceSync(text)
          const rule = sheet.cssRules[0]
          if (sheet.cssRules.length !== 1 || rule.selectorText !== ':root') throw Error('CSS')
          return [...rule.style].map(key => [key, rule.style.getPropertyValue(key)])
        }, source))
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        await toggle.press('Space')
        if (colors) await expectCode(toggle, false)
        assert.ok(await code.isHidden())
      }
      const expected = await page.evaluate(prefix => {
        const sheet = document.querySelector('link[href="/design-system.css"]').sheet
        const root = [...sheet.cssRules].find(r => r.selectorText === ':root').style
        return [...root].filter(key => key.startsWith(prefix)).map(key => [key, root.getPropertyValue(key)])
      }, topic === 'colori' ? '--colori-' : '--gradient-gradients-')
      const normalized = list => list.map(([k, v]) => [k, v.replace(/\s+/g, '')]).sort()
      assert.deepEqual(normalized(found), normalized(expected))
      console.log(width, topic, theme, found.length, 'valori e alias copiati')
    }
    await page.evaluate(() => { window.deny = true })
    const last = groups.last()
    await trigger(last).press('Enter')
    if (colors) await expectCode(trigger(last), true)
    const copy = colors ? last.getByRole('button', { name: /^Copia codice/ }) : last.locator('button')
    await copy.click()
    await last.getByText(/Copia manualmente/).waitFor()
    assert.ok(await copy.locator('.lucide-check').isHidden())
    await page.evaluate(() => { window.deny = false })
  }
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  for (const width of [1440, 390, 320]) await check(width)
} finally {
  await browser.close()
  await server?.close()
}
