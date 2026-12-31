import { simulate } from './demo-actions.mjs'
import { checkDisabledText, checkGrayText } from './disabled-reference.mjs'
import { setTheme } from './studio-theme.mjs'
// Run after pnpm studio:deploy with the local Playwright path.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4387, strictPort: true }, logLevel: 'error',
})

async function appearance(link) {
  return link.evaluate(async el => {
    await Promise.all(el.getAnimations().map(anim => anim.finished))
    if (el.querySelector('.scia')) throw Error('Scia nel percorso')
    const text = el.querySelector('.breadcrumb-label')
    const css = getComputedStyle(el)
    return [css.color, css.backgroundColor, css.boxShadow, css.textDecorationLine,
      getComputedStyle(text, '::before').content, getComputedStyle(text, '::after').content,
      el.offsetWidth, el.offsetHeight]
  })
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.goto('http://127.0.0.1:4387/#componenti')
  await page.locator('article .next').first().waitFor()
  const entry = page.getByRole('link', { name: 'Breadcrumbs', exact: true })
  assert.equal(await entry.count(), 1, 'Scheda Breadcrumbs nel catalogo')
  await entry.click()
  await page.getByRole('heading', { name: 'Breadcrumbs', level: 1 }).waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(document.querySelector('article').getAnimations().map(a => a.finished))
  })
  const trails = page.locator('article nav')
  const demo = trails.first()
  const home = demo.getByRole('link', { name: 'Inizio' })
  const link = demo.getByRole('link', { name: 'Cocktail' })
  const current = demo.locator('[aria-current=page]')
  assert.ok(await home.locator('svg').isVisible())
  assert.ok(await home.evaluate(a => {
    const label = a.querySelector('.breadcrumb-label')
    return getComputedStyle(label).clipPath === 'inset(50%)' && a.clientWidth === 48
  }), 'Inizio mantiene la sola icona')
  assert.equal(await link.getAttribute('href'), '#cocktail')
  assert.equal(await demo.locator('.lucide-chevron-right[aria-hidden=true]:visible').count(), 2)
  assert.equal(await current.innerText(), 'Aurora')
  assert.ok(await current.evaluate(el => el.tabIndex < 0 && !el.closest('a,button') &&
    !el.getAnimations({ subtree: true }).length))
  const icon = trails.locator('[aria-current=page] svg').first()
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await checkDisabledText(current, link, theme)
    await checkDisabledText(icon, home.locator('svg'), theme)
  }
  await page.emulateMedia({ forcedColors: 'active' })
  await checkGrayText(current)
  await checkGrayText(icon)
  await page.emulateMedia({ forcedColors: 'none' })
  await setTheme(page, 'light')
  assert.equal(await trails.locator(':is(a,button) :is(a,button,input,[tabindex])').count(), 0)
  assert.ok(await trails.evaluateAll(nodes => nodes.length >= 4 && nodes.every(nav =>
    nav.scrollWidth <= nav.clientWidth && nav.querySelectorAll('[aria-current=page]').length === 1 &&
    [...nav.querySelectorAll('a')].every(a => a.matches('.navigation-link[href]:not(.loruni-link)')))))
  const rest = await appearance(link)
  assert.deepEqual(rest.slice(0, 6), ['rgb(69, 69, 72)', 'rgba(0, 0, 0, 0)', 'none', 'none', 'none', 'none'])
  if (!touch) {
    await link.hover()
    assert.equal(await link.evaluate(a => getComputedStyle(a).transitionTimingFunction), 'ease-in-out')
    assert.deepEqual(await appearance(link), ['color(srgb 0.192157 0.192157 0.205882)', ...rest.slice(1)])
    await page.mouse.down()
    assert.deepEqual(await appearance(link), ['rgb(29, 29, 33)', ...rest.slice(1)])
    await page.mouse.move(0, 0)
    await page.mouse.up()
    assert.deepEqual(await appearance(link), rest)
    await link.hover()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await link.evaluate(a => getComputedStyle(a).transitionDuration), '0s')
    await page.mouse.move(0, 0)
  }
  await home.focus()
  await page.keyboard.press('Tab')
  assert.ok(await link.evaluate(a => a.matches(':focus-visible') && getComputedStyle(a).outlineWidth === '2px'))
  assert.equal(await link.evaluate(a => getComputedStyle(a).outlineColor), 'rgb(29, 29, 33)')
  await page.keyboard.press('Tab')
  assert.ok(await demo.evaluate(el => !el.contains(document.activeElement)))
  const label = page.getByRole('textbox', { name: 'Pagina corrente' })
  const long = 'Percorso'.repeat(60)
  await label.fill(long)
  assert.equal(await current.textContent(), long)
  assert.ok(await current.evaluate(el => [...el.querySelectorAll('span')].some(s =>
    s.clientWidth > 0 && s.scrollWidth > s.clientWidth && getComputedStyle(s).textOverflow === 'ellipsis')))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const trigger = trails.getByRole('button', { name: 'Livelli intermedi' }).first()
  await trigger.scrollIntoViewIfNeeded()
  if (touch) await trigger.tap()
  else await trigger.press('Enter')
  const menu = page.locator('article ol[aria-label="Livelli intermedi"]:visible')
  const items = menu.getByRole('link')
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
  assert.deepEqual(await items.allInnerTexts(), ['Menu', 'Analcolici'])
  assert.ok(await items.first().evaluate(el => el.matches(':focus') && el.checkVisibility()))
  await page.keyboard.press('ArrowDown')
  assert.ok(await items.last().evaluate(el => el.matches(':focus')))
  await page.keyboard.press('Escape')
  assert.equal(await menu.count(), 0)
  assert.ok(await trigger.evaluate(el => el.matches(':focus')))
  await trigger.press('Space')
  await page.keyboard.press('Tab')
  assert.ok(await items.last().evaluate(el => el.matches(':focus')))
  await page.keyboard.press('Tab')
  assert.equal(await menu.count(), 0)
  if (touch) {
    await trigger.tap()
    await simulate(items.last(), a => a.tap())
  } else {
    await trigger.click()
    await simulate(items.last(), a => a.press('Enter'))
  }
  assert.equal(await current.textContent(), long)
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Breadcrumbs, stati, troncamento e menu OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
