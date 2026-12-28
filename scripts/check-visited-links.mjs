// Run after building both sites. The optional final argument is the Studio origin.
import assert from 'node:assert/strict'
import { closeProfile, earth, freshPage, inkPixels, nativeVisit, vermilion } from './link-browser.mjs'
import { preview } from 'vite'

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
  assert.equal(result.color, initial.color)
  await nativeVisit(link, color)
  assert.deepEqual(result.markers, ['none', 'none'])
  assert.deepEqual(result.decoration, initial.decoration)
  assert.equal(result.icons, initial.icons)
  assert.equal(result.description, null)
  assert.equal(result.width, initial.width)
  assert.equal(result.height, initial.height)
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const mobile = width < 700
    const page = await freshPage({ viewport: { width, height }, hasTouch: mobile, reducedMotion: mobile ? 'reduce' : 'no-preference' })
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(url)
    await settle(page)
    const links = page.locator('.scia-study a')
    const first = links.first(), second = links.last()
    const light = await state(first), dark = await state(second)
    assert.equal(light.description, null)
    assert.equal(dark.description, null)
    assert.equal(await inkPixels(first, earth), 0)
    assert.equal(await inkPixels(second, vermilion), 0)
    if (!mobile) {
      await first.hover()
      await first.focus()
      assert.deepEqual(await state(first), light)
      await first.click()
    } else await first.tap()
    await page.waitForURL(/#fondamenti\/colori$/)
    await page.goBack()
    await settle(page)
    await visited(first, light, earth)
    assert.deepEqual(await state(second), dark)
    assert.equal(await inkPixels(second, vermilion), 0)
    await second.focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(/#componenti\/button$/)
    await page.goBack()
    await settle(page)
    await visited(first, light, earth)
    await visited(second, dark, vermilion)
    assert.equal(await page.locator('[aria-current][data-visited]').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(width, 'Indietro su chiaro e scuro OK')
    await page.close()
  }

  const page = await freshPage({ viewport: { width: 1440, height: 960 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4221/')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  const footer = page.locator('.footer-links a')
  const privacy = footer.first(), cookies = footer.last()
  const original = await state(privacy), other = await state(cookies)
  assert.equal(await inkPixels(privacy, vermilion), 0)
  await page.evaluate(() => history.replaceState({ other: 42 }, ''))
  await privacy.click()
  await page.waitForURL(/\/privacy-policy$/)
  await page.goBack()
  await settle(page)
  await visited(privacy, original, vermilion)
  assert.deepEqual(await state(cookies), other)
  assert.equal(await inkPixels(cookies, vermilion), 0)
  assert.deepEqual(await page.evaluate(() => history.state.other), 42)
  assert.deepEqual(await page.evaluate(() => history.state), { other: 42 })
  assert.equal(await page.locator('.loruni-button[data-visited], [href^="mailto:"][data-visited]').count(), 0)
  await cookies.click()
  await page.waitForSelector('.legal-body')
  await settle(page)
  const inline = page.locator('.legal-body a[href="/privacy-policy#titolare"]').first()
  const before = await state(inline)
  assert.equal(await inkPixels(inline, earth), 0)
  assert.deepEqual(before.decoration, ['underline', 'solid'])
  await inline.click()
  await page.waitForURL('**/privacy-policy#titolare')
  await page.goBack()
  await inline.waitFor()
  await settle(page)
  await visited(inline, before, earth)
  assert.deepEqual(errors, [])
  console.log('Indietro fra pagine, altro stato e link intatti OK')
} finally {
  await closeProfile()
  await studio?.close()
  await site.close()
}
