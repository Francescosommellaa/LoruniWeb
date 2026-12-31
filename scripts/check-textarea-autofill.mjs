import { setTheme } from './studio-theme.mjs'
// Chrome can keep the original row count on :autofill even with field-sizing: content.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4287, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4287/'
try {
  for (const surface of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
    await page.goto(base + '#componenti/textarea')
    await setTheme(page, surface)
    const area = 'html[data-surface="' + surface + '"] .textarea-guide'
    const selector = area + ' textarea[autocomplete="street-address"]'
    const field = page.locator(selector)
    await field.focus()
    await page.evaluate(() => document.fonts.ready)
    const client = await page.context().newCDPSession(page)
    await client.send('Autofill.enable')
    const { root } = await client.send('DOM.getDocument')
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    const { node } = await client.send('DOM.describeNode', { nodeId })
    const value = 'Via delle Arance, 8\nScala B\nInterno 7\nCortile sud'
    await client.send('Autofill.trigger', { fieldId: node.backendNodeId, address: { fields: [
      { name: 'NAME_FIRST', value: 'Aurora' },
      { name: 'ADDRESS_HOME_STREET_ADDRESS', value },
      { name: 'ADDRESS_HOME_CITY', value: 'Roma' },
    ] } })
    await page.locator(selector + ':autofill').waitFor({ timeout: 5000 })
    assert.equal(await field.inputValue(), value)
    assert.equal(await field.evaluate(el => el.offsetHeight), 118)
    assert.equal(await field.evaluate(el => el.ariaDescribedByElements[0].innerText), String(value.length))
    assert.equal(await page.locator(area + ' .field-demo').getByRole('status').innerText(), '')
    await field.fill('Via Roma')
    assert.equal(await field.evaluate(el => el.offsetHeight), 70)
    await page.close()
    console.log(surface, 'PASS · Autofill multilinea, conteggio e contrazione')
  }
} finally {
  await browser.close()
  await studio?.close()
}
