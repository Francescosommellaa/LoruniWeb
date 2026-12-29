import { linkReference } from './link-reference.mjs'
// Run after the Studio build. Use only internal demo targets.
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { closeProfile, freshPage } from './link-browser.mjs'

const studio = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4281, strictPort: true }, logLevel: 'error',
})

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await freshPage({ viewport: { width, height }, hasTouch: width < 700 })
    await page.goto('http://127.0.0.1:4281/#componenti/link')
    await page.waitForSelector('.link-preview')
    const url = page.url()
    await linkReference(page)
    const examples = page.locator('.link-preview a')
    const contrasts = await page.locator('.link-states a').evaluateAll(nodes => {
      const luminance = color => color.match(/\d+/g).slice(0, 3).reduce((sum, component, i) => {
        const c = Number(component) / 255
        return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      }, 0)
      return nodes.map(el => {
        const style = getComputedStyle(el)
        return (luminance(style.backgroundColor) + 0.05) / (luminance(style.color) + 0.05)
      })
    })
    assert.ok(contrasts.length === 5 && contrasts.every(ratio => ratio >= 4.5))
    assert.equal(await examples.count(), 3)
    const first = examples.first()
    const plain = examples.nth(1)
    const blank = examples.last()
    assert.equal(await plain.locator('svg').count(), 0)
    assert.equal(await plain.locator('.scia[data-underlined]').count(), 1)
    assert.equal(await blank.locator('svg.lucide-arrow-up-right').count(), 1)
    assert.equal(await first.locator('svg.lucide-arrow-right').count(), 1)
    for (const start of [false, true]) {
      await page.getByLabel('Icona a sinistra').setChecked(start)
      for (const item of [first, blank]) {
        const icon = await item.locator('svg').boundingBox()
        const text = await item.locator('.scia').boundingBox()
        assert.ok(start ? icon.x + icon.width < text.x : text.x + text.width < icon.x)
        assert.equal(await item.locator('svg').evaluate(el => getComputedStyle(el).textDecorationLine), 'none')
        assert.equal(await item.locator('svg').getAttribute('aria-hidden'), 'true')
      }
    }
    await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    await page.getByLabel('Sottolineatura a riposo').scrollIntoViewIfNeeded()
    const before = await first.boundingBox()
    const unchanged = box => assert.deepEqual(box, before)
    assert.throws(() => unchanged({ ...before, y: before.y + 1 }), assert.AssertionError)
    await page.getByLabel('Sottolineatura a riposo').check()
    assert.equal(await first.locator('.scia[data-underlined]').count(), 1)
    unchanged(await first.boundingBox())
    await page.goto(url)
    await page.waitForSelector('.link-copy a')
    await page.evaluate(() => document.fonts.ready)
    const inline = page.locator('.link-copy a')
    assert.ok(await inline.evaluate((el, narrow) => {
      const label = el.querySelector('.scia')
      const range = document.createRange()
      range.selectNodeContents(label)
      return getComputedStyle(el).fontSize === getComputedStyle(el.parentElement).fontSize &&
        getComputedStyle(label).textDecorationLine === 'underline' &&
        (!narrow || range.getClientRects().length > 1) &&
        document.documentElement.scrollWidth <= innerWidth
    }, width === 320))
    await inline.scrollIntoViewIfNeeded()
    assert.ok(await inline.evaluate(el => {
      const label = el.querySelector('.scia')
      const fragments = Array.from(label.getClientRects())
      const widths = Array.from(el.querySelectorAll('.scia'), n => getComputedStyle(n, '::after'))
        .filter(style => style.content !== 'none').map(style => parseFloat(style.width))
      return widths.length === fragments.length && fragments.every((r, i) => Math.abs(r.width - widths[i]) < 1)
    }), 'una Scia della larghezza del testo per ogni riga')
    const suffix = page.locator('.link-preview a').last()
    await suffix.scrollIntoViewIfNeeded()
    await page.waitForTimeout(380)
    assert.ok(await suffix.evaluate(el => {
      const rect = el.getBoundingClientRect()
      const cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2
      return [-23, 23].every(dy => document.elementFromPoint(cx, cy + dy)?.closest('a') === el)
    }), 'area interattiva di almeno 48 px')
    console.log(width, 'Icone, testo, sottolineatura e area touch OK')
  }
} finally {
  await closeProfile()
  await studio.close()
}
