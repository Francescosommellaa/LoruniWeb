import { paint, ratio } from './disabled-contrast.mjs'
import { linkReference } from './link-reference.mjs'
// Run after the Studio build. Use only internal demo targets.
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { closeProfile, freshPage } from './link-browser.mjs'

const studio = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4281, strictPort: true }, logLevel: 'error',
})

async function checkContrast(node) {
  const { ink, fill } = await paint(node)
  const contrast = ratio(ink, fill)
  assert.ok(contrast >= 4.5, 'Contrasto Link ' + contrast + ' per ' + ink + ' su ' + fill)
}

try {
  const probe = await freshPage()
  // 119 on white is just below 4.5. Exercise the same decimal syntax as color-mix.
  await probe.setContent('<span style="color:color(srgb .466667 .466667 .466667);background:white">Prova</span>')
  await assert.rejects(checkContrast(probe.locator('span')), /Contrasto Link 4\.47/)
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await freshPage({ viewport: { width, height }, hasTouch: width < 700 })
    await page.goto('http://127.0.0.1:4281/#componenti/link')
    await page.waitForSelector('.link-preview')
    const url = page.url()
    await linkReference(page)
    const examples = page.locator('.link-preview a')
    const states = page.locator('.link-states a')
    assert.equal(await states.count(), 5)
    for (const link of await states.all()) await checkContrast(link)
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
