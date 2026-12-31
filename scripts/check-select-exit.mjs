import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })

async function check(theme) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(base + '#componenti/select')
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  const field = page.getByRole('combobox', { name: 'Ruolo', exact: true })
  const popup = page.locator('.select-menu:popover-open')
  const band = popup.locator('.select-highlight')
  const row = name => popup.getByRole('option', { name, exact: true })
  const enter = name => row(name).hover()
  const leave = () => page.mouse.move(1, 1)
  const settle = () => popup.evaluate(n => Promise.all(n.getAnimations({ subtree: true }).map(a => a.finished)))
  async function open() {
    await field.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await field.click()
    await popup.waitFor()
    await settle()
  }
  async function frame(property, fraction) {
    const data = await band.evaluate((el, [property, fraction]) => {
      const motion = el.getAnimations().find(a => a.transitionProperty === property)
      if (!motion) return null
      motion.pause()
      const duration = motion.effect.getTiming().duration
      motion.currentTime = fraction * duration
      return { duration, y: el.getBoundingClientRect().y, opacity: Number(getComputedStyle(el).opacity) }
    }, [property, fraction])
    assert.ok(data, 'Transizione mancante · ' + property)
    return data
  }
  async function finish() {
    await band.evaluate(el => el.getAnimations().forEach(a => a.finish()))
    await settle()
  }
  async function pixel(option) {
    const box = await option.boundingBox()
    const bytes = await page.screenshot({ clip: {
      x: Math.round(box.x + 9), y: Math.round(box.y + box.height / 2), width: 1, height: 1,
    } })
    return page.evaluate(async data => {
      const image = await createImageBitmap(new Blob([new Uint8Array(data)]))
      const context = new OffscreenCanvas(1, 1).getContext('2d')
      context.drawImage(image, 0, 0)
      return [...context.getImageData(0, 0, 1, 1).data]
    }, [...bytes])
  }
  const aligned = async name => assert.deepEqual(await band.boundingBox(), await row(name).boundingBox())
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1, 'Salto da ' + a + ' a ' + b)
  await open()
  const first = row('Barista')
  const last = row('Magazzino')
  const disabled = row('Responsabile')
  const paper = await pixel(disabled)
  const boxes = () => popup.getByRole('option').evaluateAll(nodes => nodes.map(n => [n.offsetTop, n.offsetHeight]))
  const initial = await boxes()
  await enter('Barista')
  await settle()
  const hover = await pixel(first)
  assert.notDeepEqual(hover, paper)
  await leave()
  const fade = await frame('opacity', 0.5)
  assert.equal(fade.duration, 145)
  assert.ok(Math.abs(fade.opacity - 0.5) < 0.01)
  const half = await pixel(first)
  assert.ok(half[0] > Math.min(hover[0], paper[0]) && half[0] < Math.max(hover[0], paper[0]))
  await enter('Magazzino')
  const resume = await frame('opacity', 0)
  assert.ok(Math.abs(resume.opacity - fade.opacity) < 0.01)
  near((await frame('transform', 0)).y, fade.y)
  await finish()
  await aligned('Magazzino')
  await leave()
  await band.waitFor({ state: 'hidden' })
  assert.deepEqual(await pixel(last), paper)

  await first.click()
  await open()
  const ink = await pixel(first)
  const top = (await first.boundingBox()).y
  const bottom = (await last.boundingBox()).y
  await enter('Sala')
  const crossing = await frame('transform', 0.5)
  near(crossing.y, (await disabled.boundingBox()).y)
  assert.deepEqual(await pixel(disabled), paper)
  await finish()
  await enter('Magazzino')
  await settle()
  await leave()
  const mid = await frame('transform', 0.5)
  assert.equal(mid.duration, 400)
  near(mid.y, (top + bottom) / 2)
  assert.deepEqual(await pixel(first), ink)
  await enter('Magazzino')
  near((await frame('transform', 0)).y, mid.y)
  await finish()
  await aligned('Magazzino')

  // Change direction twice while crossing an unavailable row and a group heading.
  await enter('Responsabile')
  const back = await frame('transform', 0.25)
  assert.ok(back.y > top && back.y < bottom)
  assert.deepEqual(await pixel(disabled), paper)
  await enter('Sala')
  near((await frame('transform', 0)).y, back.y)
  await finish()
  await popup.getByText('Supporto', { exact: true }).hover()
  const heading = await frame('transform', 0.5)
  await enter('Magazzino')
  near((await frame('transform', 0)).y, heading.y)
  await finish()
  await aligned('Magazzino')
  await leave()
  await band.waitFor({ state: 'hidden' })
  assert.deepEqual(await pixel(last), paper)
  assert.deepEqual(await pixel(first), ink)
  assert.equal(await field.innerText(), 'Barista')
  assert.deepEqual(await boxes(), initial)

  await enter('Magazzino')
  await settle()
  await leave()
  const interrupted = await frame('transform', 0.25)
  await field.press('ArrowDown')
  near((await frame('transform', 0)).y, interrupted.y)
  await finish()
  await aligned('Sala')
  assert.equal(await field.getAttribute('aria-activedescendant'), await row('Sala').getAttribute('id'))
  for (const media of [{ reducedMotion: 'reduce' }, { forcedColors: 'active' }]) {
    await enter('Magazzino')
    await settle()
    await leave()
    await frame('transform', 0.25)
    await page.emulateMedia(media)
    await band.waitFor({ state: 'hidden' })
    await enter('Sala')
    await aligned('Sala')
    await leave()
    assert.ok(!await band.isVisible())
    await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' })
    assert.equal(await band.evaluate(n => n.getAnimations().length), 0)
  }
  await enter('Magazzino')
  await settle()
  await leave()
  await frame('transform', 0.25)
  await field.press('Escape')
  assert.equal(await popup.count(), 0)
  await open()
  assert.ok(!await band.isVisible())
  assert.equal(await first.getAttribute('aria-selected'), 'true')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(theme, 'PASS · dissolvenza, rientro, inversioni, Disabled, intestazioni, tastiera, interruzioni e riapertura')
}

try {
  for (const theme of ['dark', 'light']) await check(theme)
} finally {
  await browser.close()
  await server?.close()
}
