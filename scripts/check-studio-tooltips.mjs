import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4518, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4518/'

async function check(width, height, theme) {
  const hasTouch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.setDefaultTimeout(5000)
  const tip = page.locator('[role="tooltip"]:popover-open')
  const go = async route => {
    await page.goto(base + '#componenti/' + route)
    await page.locator('article h1').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    assert.equal(await page.locator('[title]:not([title=""])').count(), 0, 'title nativo · ' + route)
  }
  const center = el => el.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const shown = async (target, text) => {
    await tip.waitFor()
    await tip.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    assert.equal(await tip.innerText(), text)
    assert.ok(await target.evaluate(node => {
      const t = document.querySelector('.loruni-tooltip.material-tooltip:popover-open')
      const b = node.getBoundingClientRect()
      const box = t.getBoundingClientRect()
      return getComputedStyle(t).opacity === '1' && box.width && box.height && box.left >= 0 &&
        box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
        (box.bottom <= b.top || box.top >= b.bottom || box.right <= b.left || box.left >= b.right) &&
        t.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))
    }), text)
  }
  const dismiss = async () => {
    await page.keyboard.press('Escape')
    await tip.waitFor({ state: 'detached' })
    await page.mouse.move(1, 1)
  }
  const hover = async (control, text) => {
    await center(control)
    await control.hover()
    await shown(control, text ?? await control.getAttribute('aria-label'))
    await dismiss()
  }
  await go('button')
  await setTheme(page, theme)
  const icon = page.locator('.button-icons button').first()
  const radio = page.locator('header input[value="system"]')
  const search = page.locator('header .search-trigger')
  if (!hasTouch) {
    await hover(radio, 'Sistema')
    await search.hover()
    await page.waitForTimeout(360)
    if (width <= 992) await shown(search, 'Cerca')
    else assert.equal(await tip.count(), 0)
    await dismiss()
    await hover(icon)
    const regular = page.locator('.button-types button').first()
    await center(regular)
    await regular.hover()
    await page.waitForTimeout(360)
    assert.equal(await tip.count(), 0)
    await center(icon)
    await icon.focus()
    await page.keyboard.press('Tab')
    const second = page.locator('.button-icons button').nth(1)
    await shown(second, 'Continua')
    await tip.hover()
    await page.waitForTimeout(220)
    await shown(second, 'Continua')
    await dismiss()
    assert.ok(await second.evaluate(el => el.matches(':focus-visible')))
    const toggle = page.locator('.component-example').first().getByRole('button', { name: 'Mostra codice' })
    await toggle.press('Enter')
    await hover(page.locator('.studio-code button:visible').first())
    await toggle.press('Space')
    await go('navigation-link')
    await hover(page.locator('a[data-icon-only]').filter({ visible: true }).first())
    await go('breadcrumbs')
    const crumb = page.locator('.breadcrumb-path a:visible').first()
    await hover(crumb, await crumb.locator('.breadcrumb-label').textContent())
    const current = page.locator('.breadcrumb-path [aria-current=page]:visible').first()
    await hover(current, await current.textContent())
    await go('feedback')
    await hover(page.locator('.feedback-inline input[type=radio]').first())
    await go('number-input')
    await hover(page.locator('button.number-step:enabled:visible').first())
  } else {
    await center(icon)
    await icon.tap()
    await shown(icon, 'Continua')
    await page.touchscreen.tap(2, height / 2)
    await tip.waitFor({ state: 'detached' })
  }

  await go('action-button')
  const eye = page.locator('.action-password').first()
  await center(eye)
  if (!hasTouch) {
    await eye.hover()
    await shown(eye, 'Mostra password')
    await eye.click()
  } else await eye.tap()
  await shown(eye, 'Nascondi password')
  assert.equal(await eye.getAttribute('aria-label'), 'Nascondi password')
  await dismiss()
  const controls = page.locator('[aria-labelledby="componenti/action-button/disabled"] .action-demo button.action-button:disabled:visible')
  assert.equal(await controls.count(), 4)
  for (const disabled of await controls.all()) {
    await center(disabled)
    const box = await disabled.boundingBox()
    if (hasTouch) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    else await disabled.hover()
    await page.waitForTimeout(400)
    assert.equal(await tip.count(), 0)
  }
  if (hasTouch) await search.tap()
  else await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Cerca nello Studio' })
  await dialog.waitFor()
  await dialog.getByRole('searchbox').fill('Luna')
  const clear = dialog.getByRole('button', { name: 'Cancella ricerca' })
  if (!hasTouch) {
    await clear.hover()
    await shown(clear, 'Cancella ricerca')
  }
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await tip.waitFor({ state: 'detached' })
  await go('tooltip')
  const heart = page.locator('.tooltip-guide .example-row button[data-icon-only]')
  await center(heart)
  if (hasTouch) await heart.tap()
  else await heart.hover()
  await shown(heart, hasTouch ? 'Rimuovi dalla tua selezione' : 'Conserva la ricetta per dopo')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, 'icone, title, focus, tocco, Disabled, ricerca e Tooltip esplicito OK')
}

try {
  for (const size of [[1440, 960], [768, 940], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await studio?.close()
}
