import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4538, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4538/#componenti/collapse')
  const guide = page.locator('.collapse-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const mode of ['light', 'dark']) {
    await setTheme(page, mode)
    await page.keyboard.press('Control+k')
    const panel = page.locator('dialog.studio-search[open]')
    await panel.waitFor()
    await panel.evaluate(n => Promise.all(n.getAnimations().map(a => a.finished)))
    const line = panel.locator(':scope > .loruni-separatore')
    assert.equal(await line.count(), 1, 'Separatore tra campo e risultati')
    const field = panel.getByRole('searchbox')
    for (const value of ['', 'zzzzzzz']) {
      await field.fill(value)
      assert.ok(await line.evaluate(n => {
        const bar = n.previousElementSibling
        const results = n.nextElementSibling
        const rect = n.getBoundingClientRect()
        return bar.matches('.search-bar') && results.matches('.search-results') &&
          bar.getBoundingClientRect().bottom === rect.top && rect.bottom === results.getBoundingClientRect().top &&
          rect.width === bar.getBoundingClientRect().width && getComputedStyle(bar).borderBottomWidth === '0px'
      }))
    }
    const checks = await page.evaluate(() => {
      const expected = getComputedStyle(document.querySelector('.example-frame')).borderTopColor
      const valid = n => n.matches('[aria-hidden=true][data-orientation=horizontal]') &&
        n.tabIndex === -1 && n.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        n.offsetHeight === 1 && n.offsetWidth > 0 && getComputedStyle(n).borderTopColor === expected &&
        getComputedStyle(n).borderTopStyle === 'solid' && n.getAnimations().length === 0
      const lines = document.querySelectorAll('.collapse-guide > .loruni-separatore, .studio-search > .loruni-separatore')
      const groups = document.querySelectorAll('.collapse-guide .loruni-collapse')
      return {
        guideAndSearch: lines.length === document.querySelectorAll('.collapse-guide > section').length + 2 &&
          [...lines].every(valid),
        collapse: [...groups].every(group => {
          const rows = group.querySelectorAll(':scope > .collapse-item')
          const visible = [...group.querySelectorAll(':scope > .collapse-item > .loruni-separatore')]
            .filter(n => n.getClientRects().length)
          const count = group.dataset.size === 'medium' && rows.length > 1 ? rows.length + 1 : 0
          return visible.length === count && visible.every(valid)
        }),
      }
    })
    assert.deepEqual(checks, { guideAndSearch: true, collapse: true })
    await field.press('Escape')
    await panel.waitFor({ state: 'hidden' })
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · linee decorative di guide, Cerca e Collapse nei due temi OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
