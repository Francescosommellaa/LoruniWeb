// Run after the Studio build with a Playwright path and an optional Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4486, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4486/'
const browser = await chromium.launch({ channel: 'chrome' })

async function samples() {
  const sheet = document.querySelector('link[href="/design-system.css"]').sheet
  const root = [...sheet.cssRules].find(r => r.selectorText === ':root').style
  const visible = el => {
    const rect = el.getBoundingClientRect()
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && rect.height > 0 &&
      rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth && el.scrollWidth <= el.clientWidth
  }
  const img = document.querySelector('article img')
  await img.decode()
  const box = img.getBoundingClientRect()
  const backdrop = img.parentElement.getBoundingClientRect()
  if (!img.src.endsWith('/brand/outline-paper.svg') || !visible(img) || getComputedStyle(img).filter !== 'none' ||
      Math.abs(box.height - box.width * img.naturalHeight / img.naturalWidth) > 1 ||
      box.right > backdrop.left + backdrop.width / 2 || box.top < backdrop.top || box.bottom > backdrop.bottom) {
    throw Error('Pittogramma ufficiale sul lato scuro')
  }
  const reference = document.createElement('div')
  document.body.append(reference)
  try {
    return [...document.querySelectorAll('article .component-example')].map(section => {
      const name = section.querySelector('.example-frame code').innerText
      const token = root.getPropertyValue(name).trim()
      const sample = section.querySelector('[role=img]')
      reference.style.backgroundImage = token
      if (!token || !visible(sample) || getComputedStyle(sample).backgroundImage !== getComputedStyle(reference).backgroundImage) {
        throw Error(name + ' · sfumatura diversa dal foglio')
      }
      const entries = [...section.querySelectorAll('li')]
      const stops = token.slice(token.indexOf('(') + 1, -1).split(',').filter(s => s.includes('%'))
      for (const [i, stop] of stops.entries()) {
        const [hex, position] = stop.trim().split(/\s+/)
        reference.style.backgroundColor = hex
        const chip = entries[i].querySelector('.color-chip')
        if (entries[i].querySelector('strong').innerText !== position ||
            entries[i].querySelector('code').innerText !== hex.replace(/ff$/, '').toUpperCase() ||
            getComputedStyle(chip).backgroundColor !== getComputedStyle(reference).backgroundColor ||
            ![entries[i], chip, ...entries[i].querySelectorAll('strong, code')].every(visible)) throw Error(stop)
      }
      return [section.getAttribute('aria-labelledby'), name, entries.length]
    })
  } finally {
    reference.remove()
  }
}

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.goto(base + '#fondamenti/gradienti')
  const article = page.locator('article')
  await article.getByRole('heading', { name: 'Gradienti', level: 1 }).waitFor()
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  await article.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
  assert.deepEqual(await article.locator('h2').allTextContents(), ['Lineare 1', 'Radiale 1', 'Lineare 2', 'Buone pratiche'])
  assert.equal(await article.locator('.documentation-practices dt:visible').count(), 4)
  assert.equal(await article.locator('details, summary').count(), 0)
  for (const scale of [200, 100]) {
    await page.evaluate(n => { document.documentElement.style.fontSize = n + '%' }, scale)
    assert.deepEqual(await page.evaluate(samples), [
      ['fondamenti/gradienti/lineare-1', '--gradient-gradients-linear-1', 7],
      ['fondamenti/gradienti/radiale-1', '--gradient-gradients-radial-1', 5],
      ['fondamenti/gradienti/lineare-2', '--gradient-gradients-linear-2', 2],
    ])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  const toggles = article.getByRole('button', { name: 'Variabili CSS', exact: true })
  assert.equal(await toggles.count(), 3)
  for (const toggle of await toggles.all()) {
    await expectCode(toggle, false)
    if (touch) await toggle.tap()
    else await toggle.press('Enter')
    await expectCode(toggle, true)
  }
  await toggles.nth(1).press('Space')
  for (let i = 0; i < 3; i++) await expectCode(toggles.nth(i), i !== 1)
  await article.getByRole('link', { name: 'Spaziature', exact: true }).click()
  await article.getByRole('heading', { name: 'Spaziature', level: 1 }).waitFor()
  assert.equal(await article.locator('[id^="fondamenti/gradienti/"], .gradient-sample').count(), 0)
  assert.deepEqual(errors, [])
  console.log(width, theme, '3 sfumature, 14 posizioni, 100% e 200%, pannelli e passaggio OK')
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
