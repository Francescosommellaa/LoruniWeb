import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4789, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4789/'
const browser = await chromium.launch({ channel: 'chrome' })

function inspect(bar) {
  const box = el => {
    const r = el.getBoundingClientRect()
    return { ...r.toJSON(), cx: r.x + r.width / 2, cy: r.y + r.height / 2 }
  }
  const rect = selector => box(bar.querySelector(selector))
  const logo = rect('img')
  const menu = rect('.floating-trigger')
  const nav = rect('nav')
  const theme = rect('.choice-switch')
  const search = rect('.search-trigger')
  const icons = [...bar.querySelectorAll('.choice-switch svg, .search-trigger svg')]
  const aligned = (...items) => items.every(item => Math.abs(item.cy - items[0].cy) < 1)
  const narrow = innerWidth <= 640
  const errors = []
  if (Math.abs(nav.cx - box(bar).cx) >= 1) errors.push('sezioni fuori centro')
  if (logo.right >= menu.left || theme.right >= search.left) errors.push('spazio tra i comandi')
  if (!aligned(logo, menu, theme, search)) errors.push('asse dei comandi')
  if (narrow ? nav.top < search.bottom : !aligned(nav, menu) || menu.right >= nav.left || nav.right >= theme.left) {
    errors.push('ordine dei gruppi')
  }
  if (icons.length !== 4 || icons.some(icon => {
    const r = box(icon)
    return !icon.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
      r.width !== 16 || r.height !== 16 || !aligned(search, r)
  })) errors.push('icone del tema e lente')
  if (search.width !== search.height || search.width < (matchMedia('(any-pointer: coarse)').matches ? 48 : 32)) {
    errors.push('area di Cerca')
  }
  return errors
}

try {
  for (const width of [1440, 1024, 768, 641, 640, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 700 })
    await page.goto(base + '#componenti/button')
    const header = page.getByRole('banner')
    await header.waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      await header.locator('img').evaluate(img => img.decode())
      assert.deepEqual(await header.evaluate(inspect), [], width + ' · ' + theme)
    }
    const search = header.getByRole('button', { name: 'Cerca', exact: true })
    const dialog = page.getByRole('dialog', { name: 'Cerca nello Studio' })
    await search.press('Enter')
    await dialog.getByRole('searchbox').fill('Button')
    // Reopen in the same task, before the queued native close event reaches React.
    const reopened = await dialog.evaluate(async el => {
      const closed = new Promise(resolve => el.addEventListener('close', resolve, { once: true }))
      el.close()
      document.activeElement.click()
      await closed
      return el.open
    })
    assert.ok(reopened, 'La seconda attivazione di Cerca deve riaprire subito la modale')
    assert.equal(await dialog.getByRole('searchbox').inputValue(), '')
    assert.ok(await dialog.getByRole('searchbox').evaluate(el => el === document.activeElement))
    await page.keyboard.press('Escape')
    assert.ok(await search.evaluate(el => el === document.activeElement))
    console.log(width, '· Topbar, sezioni centrate, icone e bersagli nei due temi OK')
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
