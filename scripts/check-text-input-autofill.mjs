import { setTheme } from './studio-theme.mjs'
// Exercise Chrome's native autofill with a synthetic address in a fresh context.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4267, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4267/'
try {
  for (const surface of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
    await page.goto(base + '#componenti/text-input')
    await setTheme(page, surface)
    const selector = '.input-guide:has(.example-row[data-surface="' + surface + '"])'
    const area = page.locator(selector)
    const name = area.locator('input[autocomplete="given-name"]')
    const email = area.locator('input[type=email]:enabled')
    const assertNeutral = async () => {
      const status = '.field-status[role=status]'
      assert.equal(await area.locator(status).count(), 3)
      for (const label of ['Email', 'Sito web', 'Cocktail']) {
        const field = area.locator('.loruni-field').filter({ has: page.getByLabel(label, { exact: true }) })
        assert.equal(await field.locator(status).innerText(), '', label)
      }
    }
    await name.focus()
    await page.evaluate(() => document.fonts.ready)
    const size = () => name.evaluate(node => [node.offsetWidth, node.offsetHeight])
    const initial = await size()
    const client = await page.context().newCDPSession(page)
    await client.send('Autofill.enable')
    const { root } = await client.send('DOM.getDocument')
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: selector + ' input[autocomplete="given-name"]' })
    const { node } = await client.send('DOM.describeNode', { nodeId })
    await client.send('Autofill.trigger', { fieldId: node.backendNodeId, address: { fields: [
      { name: 'NAME_FIRST', value: 'Aurora' },
      { name: 'NAME_LAST', value: 'Luce' },
      { name: 'EMAIL_ADDRESS', value: 'aurora@example.org' },
    ] } })
    await area.locator('input[type=email]:autofill').waitFor({ timeout: 5000 })
    assert.ok(await name.evaluate(el => el.matches(':autofill')))
    assert.equal(await name.inputValue(), 'Aurora')
    assert.deepEqual(await size(), initial)
    await assertNeutral()
    await area.getByRole('button', { name: 'Cancella Nome' }).click()
    assert.equal(await name.inputValue(), '')
    assert.equal(await email.inputValue(), 'aurora@example.org')
    await assertNeutral()
    assert.equal(await page.locator('input:autofill').count(), 1)
    await page.close()
    console.log(surface, 'PASS · Autofill nativo, Clear e isolamento dei campi')
  }
} finally {
  await browser.close()
  await studio?.close()
}
