import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4588, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4588/'
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(base + '#componenti/action-button')
  await setTheme(page, theme)
  const demo = id => page.locator('section[aria-labelledby="componenti/action-button/' + id + '"] .action-demo')
  const hit = el => touch ? el.tap() : el.click()
  const focused = el => el.evaluate(node => node === document.activeElement)
  const settle = el => el.evaluate(async node => {
    await Promise.all(node.getAnimations({ subtree: true })
      .filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})))
  })
  await page.locator('article').evaluate(async el => {
    await document.fonts.ready
    await Promise.all(el.getAnimations().map(a => a.finished))
  })
  for (const [id, glyph] of [['cerca', 'search'], ['calendario', 'calendar-days'], ['orologio', 'clock'], ['comando', 'copy']]) {
    const row = demo(id)
    assert.equal(await row.count(), 1, id)
    const trigger = row.locator('button.action-button:visible')
    assert.equal(await trigger.count(), 1, id)
    const action = trigger.first()
    await action.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const icon = action.locator('.lucide-' + glyph)
    assert.ok(await icon.evaluate(el => el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0))
    assert.ok(await action.getAttribute('aria-label'))
    const side = touch ? 48 : 40
    assert.deepEqual(await action.evaluate(el => [el.offsetWidth, el.offsetHeight]), [side, side])
    const result = row.locator('.action-bar > output')
    const before = await result.innerText()
    if (id === 'comando') {
      assert.ok(await action.evaluate(el => el.matches('.action-command')))
      await action.press('Space')
      assert.equal(await result.innerText(), 'Luna · copia 1')
      await hit(action)
      assert.equal(await result.innerText(), 'Luna · copia 2')
      assert.equal(await action.locator('.lucide-check').count(), 0)
      continue
    }
    const panel = row.getByRole('dialog')
    const open = async () => {
      await panel.waitFor()
      await settle(panel)
      assert.equal(await action.getAttribute('aria-haspopup'), 'dialog')
      assert.equal(await action.getAttribute('aria-expanded'), 'true')
      assert.equal(await action.getAttribute('aria-controls'), await panel.getAttribute('id'))
      assert.ok(await panel.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return el.contains(document.activeElement) && el.checkVisibility({ opacityProperty: true })
          && rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight
      }), id)
      if (width === 320) assert.equal(await icon.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    }
    const closed = async () => {
      await panel.waitFor({ state: 'hidden' })
      await row.locator('.action-dialog[aria-expanded=false]').waitFor()
      assert.ok(await focused(action))
    }
    await action.press('Enter')
    await open()
    if (id === 'orologio') await hit(panel.locator('[data-time="21"]'))
    await page.keyboard.press('Escape')
    await closed()
    assert.equal(await result.innerText(), before)
    await hit(action)
    await open()
    let expected
    if (id === 'cerca') {
      const field = panel.getByRole('searchbox')
      await field.fill('xyz')
      assert.ok(await panel.getByText('Nessun cocktail trovato.').isVisible())
      await hit(panel.locator('.text-input-clear'))
      assert.equal(await field.inputValue(), '')
      assert.ok(await focused(field))
      await field.fill('alb')
      assert.equal(await panel.getByRole('button', { name: 'Luna', exact: true }).count(), 0)
      await field.press('Enter')
      expected = 'Alba'
    } else if (id === 'calendario') {
      const date = panel.locator('[role=gridcell]:not([aria-selected=true]) [data-date]:not([data-outside])').first()
      expected = (await date.getAttribute('data-date')).split('-').reverse().join('/')
      await hit(date)
    } else {
      for (const time of ['20', '20:4', '20:45']) await hit(panel.locator('[data-time="' + time + '"]'))
      expected = '20:45'
    }
    await closed()
    assert.equal(await result.innerText(), expected)
    assert.notEqual(expected, before)
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log('PASS', width, theme, 'Cerca, Calendario, Orologio e Comando personalizzato')
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
