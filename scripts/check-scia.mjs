import { simulate } from './demo-actions.mjs'
import { linkReference } from './link-reference.mjs'
// Run after building the site and Studio, using the existing Chrome installation.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { animationURL, localReferences } from './link-browser.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const studio = await serve('studio', 4201)
const site = await serve('.', 4202)
const url = 'http://127.0.0.1:4201/'
const errors = []
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
page.on('pageerror', e => errors.push(e.message))

async function settle() {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
}

// Inspect the ink and the halo separately in the last row of the label and below it.
async function frame(label, fraction) {
  if (fraction !== undefined) await label.evaluate((el, t) => {
    const motion = el.getAnimations()
    if (!motion.length) throw Error('Transizione assente')
    for (const a of motion) {
      a.pause()
      a.currentTime = Number(a.effect.getTiming().duration) * t
    }
  }, fraction)
  const baseInk = await label.evaluate(el => getComputedStyle(el).color.match(/\d+/g).map(Number))
  assert.deepEqual(baseInk, await label.evaluate(el => el.closest('a').matches(':hover')) ? [179, 68, 31] : [29, 29, 33])
  const { x, y, width, height } = await label.boundingBox()
  const png = await page.screenshot({ clip: {
    x: Math.ceil(x), y: Math.round(y + height) - 2, width: Math.floor(width) - 1, height: 7,
  } })
  return page.evaluate(async ({ bytes, baseInk }) => {
    const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, img.width, img.height)
    const row = y => Array.from({ length: img.width }, (_, x) => {
      const i = 4 * (y * img.width + x)
      return data.slice(i, i + 3)
    })
    const ink = row(1).map(rgb => rgb.every((channel, i) => channel === baseInk[i]))
    const background = row(6)[0]
    const halo = row(3).map(rgb => Math.max(...rgb.map((v, i) => Math.abs(v - background[i]))))
    return {
      coverage: ink.filter(Boolean).length / ink.length,
      left: ink[1], right: ink.at(-2),
      glow: Math.max(...halo), peak: halo.indexOf(Math.max(...halo)) / halo.length,
    }
  }, { bytes: Array.from(png), baseInk })
}

try {
  await localReferences(page)
  await page.goto(url)
  await settle()
  const cover = page.locator('.gallery .cover').first()
  await cover.scrollIntoViewIfNeeded()
  const original = await cover.boundingBox()
  await cover.hover()
  await settle()
  const raised = await cover.boundingBox()
  await page.mouse.move(0, 0)
  await page.goto(url + '#fondamenti/movimento')
  await settle()
  const links = page.locator('.scia-study a')
  console.log('Spostamento copertina', raised.y - original.y, 'Anteprime Scia', await links.count())
  assert.deepEqual(raised, original)
  assert.equal(await links.count(), 2)
  const link = links.first()
  const label = link.locator('.scia')
  await link.scrollIntoViewIfNeeded()
  const rest = await label.boundingBox()
  const off = await frame(label)
  assert.equal(off.coverage, 0)
  await link.hover()
  const mid = await frame(label, 0.5)
  console.log({ off, mid })
  assert.ok(mid.left && !mid.right && mid.coverage > 0.45 && mid.coverage < 0.55)
  assert.ok(mid.glow > off.glow + 8 && mid.peak > 0.25 && mid.peak < 0.55)
  assert.ok(mid.glow <= 36, 'Bagliore discreto sul fondo chiaro')
  const late = await frame(label, 0.7)
  assert.ok(late.peak > mid.peak + 0.2 && late.coverage > mid.coverage)
  await label.evaluate(el => el.getAnimations().forEach(a => a.finish()))
  const end = await frame(label)
  assert.equal(end.coverage, 1)
  assert.equal(end.glow, off.glow)
  assert.deepEqual(await label.boundingBox(), rest)
  await page.mouse.move(0, 0)
  const retreat = await frame(label, 0.5)
  assert.ok(retreat.left && !retreat.right)
  await link.hover()
  const reverse = await frame(label, 0.25)
  console.log({ late, end, retreat, reverse })
  assert.ok(reverse.coverage > retreat.coverage && reverse.coverage < 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await frame(label), end)
  assert.equal(await label.evaluate(el => el.getAnimations().length), 0)
  await page.mouse.move(0, 0)
  assert.deepEqual(await frame(label), off)
  await links.last().focus()
  await page.keyboard.press('Shift+Tab')
  assert.ok(await link.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
  assert.deepEqual(await frame(label), end)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.keyboard.press('Tab')
  await settle()
  assert.deepEqual(await frame(label), off)
  await simulate(links.last(), () => page.keyboard.press('Enter'))
  await linkReference(page)
  await links.last().press('Enter')
  await page.waitForURL(animationURL)
  await page.getByRole('heading', { name: 'W3C' }).waitFor()
  for (const width of [390, 320]) {
    const mobile = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 740 }, hasTouch: true })
    await localReferences(mobile)
    await mobile.goto(url + '#fondamenti/movimento')
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const last = mobile.locator('.scia-study a').last()
    await simulate(last, a => a.tap())
    await linkReference(mobile)
    await last.tap()
    await mobile.waitForURL(animationURL)
    await mobile.getByRole('heading', { name: 'W3C' }).waitFor()
    await mobile.close()
  }
  await page.goto('http://127.0.0.1:4202/')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  for (const control of await page.locator('.loruni-button, .bar-scroll, .bar-link, .footer-links a').all()) {
    if (!await control.isVisible()) continue
    await page.mouse.move(0, 0)
    await control.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await settle()
    const box = await control.boundingBox()
    await control.hover()
    await settle()
    assert.deepEqual(await control.boundingBox(), box)
  }
  assert.equal(await page.locator('.bar-scroll .scia, .bar-link .scia, .footer-links a .scia').count(), 5)
  assert.deepEqual(errors, [])
  console.log('Scia, inversione, focus, tocco e posizione dei controlli OK')
} finally {
  await browser.close()
  await studio.close()
  await site.close()
}
