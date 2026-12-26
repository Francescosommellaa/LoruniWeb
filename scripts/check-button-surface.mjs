// Exercise a real hover and inspect the same surface at rest, in motion and after reversal.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4194, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4194/') + '#componenti/button'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const button = page.locator('.button-preview button')
  const choose = (name, label) => page.getByLabel(name, { exact: true }).selectOption({ label })
  const frame = () => button.evaluate(el => {
    const content = el.querySelector('.button-content')
    const label = content.querySelector('span:not(.button-glyph)')
    const line = getComputedStyle(label, '::after')
    return {
      edge: getComputedStyle(el, '::after').content,
      decoration: [el, content, label].map(n => getComputedStyle(n).textDecorationLine),
      filters: [el, content, label, el.querySelector('svg')].map(n => getComputedStyle(n).filter),
      line: line.content, lineWidth: parseFloat(line.width), textWidth: label.getBoundingClientRect().width,
      linePosition: line.backgroundPositionX, fill: getComputedStyle(el).backgroundColor,
      gap: el.querySelector('svg').getBoundingClientRect().left - label.getBoundingClientRect().right,
    }
  })
  await button.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  for (const name of ['Primary', 'Secondary', 'Outline', 'Ghost', 'Link']) {
    await choose('Variante', name)
    await page.waitForTimeout(360)
    const rest = await frame()
    await button.hover()
    await page.waitForTimeout(80)
    const mid = await frame()
    await page.waitForTimeout(320)
    const end = await frame()
    for (const item of [rest, mid, end]) {
      assert.equal(item.edge, 'none', name + ' senza linea sul bordo')
      assert.deepEqual(item.filters, ['none', 'none', 'none', 'none'])
      assert.deepEqual(item.decoration, ['none', 'none', 'none'])
      if (name === 'Link') {
        assert.notEqual(item.line, 'none')
        assert.ok(item.lineWidth > 0 && Math.abs(item.lineWidth - item.textWidth) < 1)
      } else assert.equal(item.line, 'none')
    }
    const key = name === 'Link' ? 'linePosition' : 'fill'
    assert.notEqual(mid[key], rest[key], name + ' avvio')
    assert.notEqual(mid[key], end[key], name + ' passaggio progressivo')
    assert.ok(end.gap - rest.gap >= 3.9, name + ' icona finale')
    await page.mouse.move(0, 0)
    await page.waitForTimeout(380)
    assert.equal((await frame())[key], rest[key], name + ' ritorno')
  }
  await button.hover()
  await page.waitForTimeout(60)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  assert.notEqual((await frame()).line, 'none')
  await choose('Icona', 'Solo icona')
  assert.equal(await button.evaluate(el => getComputedStyle(el.querySelector('.button-glyph'), '::after').content), 'none')
  const sample = page.locator('.button-sizes button').first()
  await sample.click()
  assert.equal(await sample.locator('.lucide-check').count(), 0)
  assert.match(await page.locator('.button-result').innerText(), /Small/)
  console.log('Superfici, sottolineatura unica e conferma contestuale OK', url)
} finally {
  await browser.close()
  await server?.close()
}
