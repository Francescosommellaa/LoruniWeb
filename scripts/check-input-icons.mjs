import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4868, strictPort: true }, logLevel: 'error' })
const errors = []

// Inspect the painted parts against the editable area, including a fixed symbol like @.
const sides = field => field.evaluate(el => {
  const { left, right } = el.getBoundingClientRect()
  const css = getComputedStyle(el)
  return [...el.parentElement.querySelectorAll('svg, .input-affix')].filter(n =>
    n.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(n => {
    const r = n.getBoundingClientRect()
    if (!r.width || !r.height || r.left < left || r.right > right) return 'clipped'
    const side = r.right <= left + parseFloat(css.paddingLeft) ? 'start' :
      r.left >= right - parseFloat(css.paddingRight) ? 'end' : 'overlap'
    return side + ':' + (n.textContent || n.tagName)
  })
})

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4868/#componenti/input/icone')
  await setTheme(page, theme)
  const area = page.locator('article.input-guide')
  const field = name => area.getByLabel(name, { exact: true })
  const hit = el => touch ? el.tap() : el.click()
  const author = field('Autore')
  await author.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await hit(author)
  await author.fill('aurora')
  const second = area.locator('section[aria-labelledby="componenti/input/icone"] input').nth(1)
  const profile = field('Profilo')
  await profile.fill('aurora')
  assert.equal(await profile.inputValue(), 'aurora')
  assert.ok(await profile.evaluate(el => el.ariaDescribedByElements.some(part => part.innerText === '@')))
  const password = field('Password')
  const clear = password.locator('..').locator('.text-input-clear')
  const padding = () => password.evaluate(el => getComputedStyle(el).paddingInlineEnd)
  const initial = await padding()
  assert.ok(await clear.isHidden())
  await password.fill('Campione')
  const divider = await clear.evaluate(el => {
    const line = getComputedStyle(el, '::after')
    return line.content !== 'none' && line.visibility === 'visible' && line.pointerEvents === 'none' &&
      parseFloat(line.borderInlineEndWidth) === 1 && parseFloat(line.top) >= 8 &&
      parseFloat(line.bottom) >= 8 && parseFloat(line.height) > 0
  })
  const state = { author: await sides(author), second: await sides(second), profile: await sides(profile),
    password: await sides(password), divider, urls: await area.locator('input[type=url]').count() }
  assert.equal(await padding(), initial)
  await hit(clear)
  assert.equal(await password.inputValue(), '')
  assert.ok(await clear.isHidden())
  assert.equal(await padding(), initial)
  assert.ok(await clear.evaluate(el => {
    const line = getComputedStyle(el, '::after')
    return line.content === 'none' || line.visibility === 'hidden'
  }))
  assert.deepEqual(state, { author: ['start:svg'], second: ['end:svg'], profile: ['start:@'],
    password: ['start:svg', 'end:svg', 'end:svg'], divider: true, urls: 0 })
  await page.close()
  console.log(width, theme, 'Icone, prefisso e divisore dei comandi OK')
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
