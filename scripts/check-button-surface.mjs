// Exercise a real hover and inspect the same surface at rest, in motion and after reversal.
import { buttonReference } from './button-reference.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4194, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4194/') + '#componenti/button'

async function surfaces(page, selector, withIcon) {
  const example = name => page.locator(selector + ' [data-size=medium][data-variant=' + name.toLowerCase() + ']')
  let button = example('Primary')
  const frame = () => button.evaluate(el => {
    const content = el.querySelector('.button-content')
    const label = content.querySelector('span:not(.button-glyph)')
    const line = getComputedStyle(label, '::after')
    const icon = el.querySelector('svg')
    return {
      edge: getComputedStyle(el, '::after').content,
      decoration: [el, content, label].map(n => getComputedStyle(n).textDecorationLine),
      filters: [el, content, label, ...el.querySelectorAll('svg')].map(n => getComputedStyle(n).filter),
      line: line.content, fill: getComputedStyle(el).backgroundColor,
      gap: icon ? icon.getBoundingClientRect().left - label.getBoundingClientRect().right : null,
    }
  })
  await button.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  for (const name of ['Primary', 'Secondary', 'Outline', 'Ghost']) {
    button = example(name)
    await button.scrollIntoViewIfNeeded()
    await page.waitForTimeout(360)
    const rest = await frame()
    await button.hover()
    await page.waitForTimeout(80)
    const mid = await frame()
    await page.waitForTimeout(320)
    const end = await frame()
    for (const item of [rest, mid, end]) {
      assert.equal(item.edge, 'none', name + ' senza linea sul bordo')
      assert.deepEqual(item.filters, Array(withIcon ? 4 : 3).fill('none'))
      if (!withIcon) assert.equal(item.gap, null)
      assert.deepEqual(item.decoration, ['none', 'none', 'none'])
      assert.equal(item.line, 'none')
    }
    const key = 'fill'
    assert.notEqual(mid[key], rest[key], name + ' avvio')
    assert.notEqual(mid[key], end[key], name + ' passaggio progressivo')
    if (withIcon) assert.ok(end.gap - rest.gap >= 3.9, name + ' icona finale')
    await page.mouse.move(0, 0)
    await page.waitForTimeout(380)
    assert.equal((await frame())[key], rest[key], name + ' ritorno')
  }
  await button.hover()
  await page.waitForTimeout(60)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  assert.equal((await frame()).line, 'none')
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const arrows = page.locator('.button-prefix-suffix button')
  await arrows.first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  for (const arrow of await arrows.all()) {
    await arrow.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const glyph = arrow.locator('.button-glyph')
    const label = arrow.locator('.button-label')
    const direction = await glyph.locator('.lucide-arrow-left').count() ? -1 : 1
    const box = await arrow.boundingBox()
    const text = await label.boundingBox()
    const start = (await glyph.boundingBox()).x
    const offset = async () => direction * ((await glyph.boundingBox()).x - start)
    await arrow.hover()
    await page.waitForTimeout(80)
    const mid = await offset()
    assert.ok(mid > 0 && mid < 4, 'uscita progressiva ' + direction + ' · ' + mid)
    await page.mouse.move(0, 0)
    await page.waitForTimeout(320)
    assert.equal(Math.abs(await offset()), 0)
    await arrow.hover()
    await page.waitForTimeout(320)
    assert.equal(await offset(), 4)
    assert.deepEqual(await arrow.boundingBox(), box)
    assert.deepEqual(await label.boundingBox(), text)
    await page.mouse.down()
    await page.waitForTimeout(320)
    assert.equal(Math.abs(await offset()), 0)
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await arrow.hover()
    await page.waitForTimeout(80)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(Math.abs(await offset()), 0)
    assert.equal(await glyph.evaluate(el => el.getAnimations().length), 0)
    await page.mouse.move(0, 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
  assert.equal(await arrows.count(), 6)
  await surfaces(page, '.button-types', false)
  const reference = await buttonReference(page)
  await reference.emulateMedia({ reducedMotion: 'no-preference' })
  await surfaces(reference, '[data-example=available]', true)
  await reference.close()
  const icons = page.locator('.button-icons [data-icon-only]')
  assert.equal(await icons.count(), 6)
  for (const icon of await icons.all()) {
    assert.equal(await icon.evaluate(el => getComputedStyle(el.querySelector('.button-glyph'), '::after').content), 'none')
  }
  const sample = page.locator('.button-sizes button').first()
  await sample.click()
  assert.equal(await sample.locator('.lucide-check').count(), 0)
  assert.match(await page.locator('.button-sizes output').innerText(), /Piccolo/)
  console.log('Superfici, assenza di sottolineatura e conferma contestuale OK', url)
} finally {
  await browser.close()
  await server?.close()
}
