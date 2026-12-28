// Run after building both sites. The optional final argument is the Studio origin.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4221)
const studio = process.argv[3] ? null : await serve('studio', 4222)
const url = (process.argv[3] || 'http://127.0.0.1:4222/') + '#fondamenti/movimento'
const errors = []

async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
}

const state = link => link.evaluate(el => ({
  color: getComputedStyle(el).color,
  description: el.getAttribute('aria-description'),
  width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height,
  markers: ['::before', '::after'].map(pseudo => getComputedStyle(el, pseudo).content),
  decoration: [getComputedStyle(el).textDecorationLine, getComputedStyle(el).textDecorationStyle],
  icons: el.querySelectorAll('svg').length,
}))

async function visited(link, initial, color) {
  assert.ok(await link.isVisible())
  const result = await state(link)
  assert.equal(result.color, color)
  assert.notEqual(result.color, initial.color)
  assert.deepEqual(result.markers, ['none', 'none'])
  assert.deepEqual(result.decoration, initial.decoration)
  assert.equal(result.icons, initial.icons)
  assert.equal(result.description, 'Già visitato')
  assert.equal(result.width, initial.width)
  assert.equal(result.height, initial.height)
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const mobile = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, reducedMotion: mobile ? 'reduce' : 'no-preference' })
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(url)
    await settle(page)
    const links = page.locator('.scia-study a')
    const first = links.first(), second = links.last()
    const light = await state(first), dark = await state(second)
    assert.equal(light.description, null)
    assert.equal(dark.description, null)
    if (!mobile) {
      await first.hover()
      await first.focus()
      assert.deepEqual(await state(first), light)
      await first.click()
    } else await first.tap()
    await page.waitForURL(/#fondamenti\/colori$/)
    await page.goBack()
    await settle(page)
    await visited(first, light, 'rgb(153, 68, 31)')
    assert.deepEqual(await state(second), dark)
    await second.focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(/#componenti\/button$/)
    await page.goBack()
    await settle(page)
    await visited(first, light, 'rgb(153, 68, 31)')
    await visited(second, dark, 'rgb(242, 178, 162)')
    assert.equal(await page.locator('[aria-current][data-visited]').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(width, 'Indietro su chiaro e scuro OK')
    await page.close()
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4221/')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  const footer = page.locator('.footer-links a')
  const privacy = footer.first(), cookies = footer.last()
  const original = await state(privacy), other = await state(cookies)
  await page.evaluate(() => history.replaceState({ other: 42 }, ''))
  await privacy.click()
  await page.waitForURL(/\/privacy-policy$/)
  await page.goBack()
  await settle(page)
  await visited(privacy, original, 'rgb(242, 178, 162)')
  assert.deepEqual(await state(cookies), other)
  assert.deepEqual(await page.evaluate(() => history.state.other), 42)
  assert.ok(await page.evaluate(() => history.state.loruniVisited.every(Number.isInteger)))
  assert.equal(await page.locator('.loruni-button[data-visited], [href^="mailto:"][data-visited]').count(), 0)
  await cookies.click()
  await page.waitForSelector('.legal-body')
  await settle(page)
  const inline = page.locator('.legal-body a[href="/privacy-policy#titolare"]').first()
  const before = await state(inline)
  assert.deepEqual(before.decoration, ['underline', 'solid'])
  await inline.click()
  await page.waitForURL('**/privacy-policy#titolare')
  await page.goBack()
  await inline.waitFor()
  await settle(page)
  await visited(inline, before, 'rgb(153, 68, 31)')
  assert.deepEqual(errors, [])
  console.log('Indietro fra pagine, altro stato e link intatti OK')
} finally {
  await browser.close()
  await studio?.close()
  await site.close()
}
