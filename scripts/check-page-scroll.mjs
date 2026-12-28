// After both builds, use the installed Chrome and pass the local Playwright path.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const home = await serve('.', 4317)
const studio = await serve('studio', 4318)
const failures = []

async function exercise(isStudio, width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  const name = (isStudio ? 'Studio' : 'Home') + ' ' + width
  const check = (ok, message) => { if (!ok) failures.push(name + ' ' + message) }
  page.on('pageerror', e => failures.push(name + ' ' + e.message))
  page.on('console', e => { if (e.type() === 'error') failures.push(name + ' ' + e.text()) })
  const jump = async top => {
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top)
    await page.waitForTimeout(500)
  }
  const header = page.locator('header')
  const top = page.getByRole(isStudio ? 'button' : 'link', { name: 'Torna in alto', exact: true })
  const shape = () => top.evaluate(el => {
    const surface = getComputedStyle(el, '::after')
    const { x, y, width, height } = el.getBoundingClientRect()
    const hit = document.elementFromPoint(x + width / 2, y + height / 2)
    return {
      w: parseFloat(surface.width), h: parseFloat(surface.height), radius: parseFloat(surface.borderRadius),
      hit: height >= 48 && width >= 48 && el.contains(hit) && innerHeight - y - height <= 32,
      icon: Number(getComputedStyle(el.querySelector('.button-content')).opacity),
    }
  })
  const circle = async () => {
    const { w, h, radius, hit, icon } = await shape()
    check(w === h && w >= 48 && radius >= w / 2 && hit && icon === 1, 'cerchio con freccia')
  }
  await page.goto(isStudio ? 'http://127.0.0.1:4318/#fondamenti/movimento' : 'http://127.0.0.1:4317/')
  if (!isStudio) await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1200)
  check((await header.boundingBox()).y === 0, 'testata iniziale')
  await jump(450)
  const hidden = await header.boundingBox()
  check(hidden.y + hidden.height <= 0, 'discesa')
  await jump(350)
  check((await header.boundingBox()).y === 0, 'risalita')
  await jump(100000)
  if (!await top.count()) {
    check(false, 'ritorno assente')
    await page.close()
    return
  }
  if (!touch) {
    const { w, h, hit, icon } = await shape()
    check(w >= 96 && h > 0 && h <= 4 && hit && icon === 0, 'linea sul bordo')
    await top.hover()
    await page.waitForTimeout(500)
    await circle()
    await page.mouse.move(10, 200)
    await page.waitForTimeout(500)
    check((await shape()).h <= 4, 'ritorno alla linea')
    await top.hover()
    await page.waitForTimeout(500)
  }
  await circle()
  const start = await page.evaluate(() => scrollY)
  await page.evaluate(() => {
    window.samples = []
    const frame = t => {
      window.samples.push([t, scrollY])
      if (scrollY && t - window.samples[0][0] < 2200) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  if (touch) await top.tap()
  else await top.click()
  await page.waitForFunction(() => scrollY === 0, null, { timeout: 2400 })
  const frames = await page.evaluate(() => window.samples)
  const first = Math.max(0, frames.findIndex(([, y]) => y < start) - 1)
  const duration = frames.at(-1)[0] - frames[first][0]
  const progress = fraction => 1 - frames.find(([t]) => t >= frames[first][0] + fraction * duration)[1] / start
  const early = progress(.15)
  const late = progress(.85)
  console.log(name, Math.round(duration), 'ms', Math.round(100 * early), Math.round(100 * late), '%')
  check(duration >= 300 && early < .15 && late > .85 && frames.every(([, y], i) => !i || y <= frames[i - 1][1]), 'ease-in-out')
  check(new URL(page.url()).hash === (isStudio ? '#fondamenti/movimento' : '#inizio'), 'destinazione')
  await jump(100000)
  await page.keyboard.press('End')
  await top.focus()
  await page.waitForTimeout(500)
  await circle()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(140)
  check(await page.evaluate(max => scrollY > 0 && scrollY < max, start), 'risalita da tastiera')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(90)
  check(await page.evaluate(() => scrollY === 0), 'arresto live')
  await jump(100000)
  await top.focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(70)
  check(await page.evaluate(() => scrollY === 0 && document.documentElement.scrollWidth <= innerWidth), 'ritorno ridotto e larghezza')
  if (width === 390) {
    await jump(100000)
    await top.focus()
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press('Shift+Tab')
      await page.waitForTimeout(70)
      const { inside, covered } = await header.evaluate(el => {
        const active = document.activeElement
        return {
          inside: el.contains(active),
          covered: active.getBoundingClientRect().top < el.getBoundingClientRect().bottom,
        }
      })
      if (inside) break
      check(!covered, 'focus coperto in risalita')
    }
  }
  await page.close()
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const site of [false, true]) await exercise(site, width, height)
  }
} finally {
  await browser.close()
  await Promise.all([home.close(), studio.close()])
}
assert.deepEqual(failures, [])
