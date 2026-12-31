import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })

async function check(route, theme, width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(base + '#componenti/' + route)
  await setTheme(page, theme)
  const menu = page.locator('.select-menu:popover-open')
  const row = name => menu.getByRole('option', { name, exact: true })
  const click = target => touch ? target.tap() : target.click()
  const settle = () => menu.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
  async function open(trigger) {
    await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await click(trigger)
    await menu.waitFor()
    await settle()
  }

  if (route === 'select/due-livelli') {
    const trigger = page.getByRole('button', { name: 'Componi il servizio' })
    const arrow = trigger.locator('.floating-chevron')
    const visible = await arrow.isVisible()
    await open(trigger)
    const frames = []
    for (const name of ['Bicchiere', 'Torna ai gruppi', 'Guarnizioni', 'Torna ai gruppi']) {
      await click(name === 'Torna ai gruppi' ? menu.getByRole('button', { name }) : row(name))
      const sizes = await menu.locator('.brace-window').evaluate(el => {
        const slide = el.getAnimations({ subtree: true }).find(a => a.transitionProperty === 'translate')
        slide.pause()
        const data = [0, 85, 170].map(t => {
          slide.currentTime = t
          return [el.scrollWidth - el.clientWidth, el.offsetHeight - el.clientHeight, el.scrollLeft]
        })
        slide.finish()
        return data
      })
      frames.push(...sizes)
      // Going back can cancel the departing button's press effect. Wait for
      // the entire new panel to be still, including any replacement motions.
      await page.waitForFunction(el => !el.getAnimations({ subtree: true })
        .some(a => a.playState === 'running' || a.pending), await menu.elementHandle())
    }
    assert.deepEqual({ visible, frames }, { visible: true, frames: Array(12).fill([0, 0, 0]) })
    assert.ok(await arrow.isVisible())
    const rotation = () => arrow.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a)
    assert.equal(await rotation(), -1)
    await page.keyboard.press('Escape')
    await trigger.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
    assert.equal(await rotation(), 1)
  } else {
    const combo = route === 'combobox'
    const trigger = page.getByRole('combobox', { name: combo ? 'Prodotto' : 'Ruolo', exact: true })
    const before = combo ? 'Americano' : 'Barista'
    const after = combo ? 'Spritz' : 'Sala'
    await open(trigger)
    const band = menu.locator('.select-highlight')
    if (!touch) {
      await row(before).hover()
      const fade = await band.evaluate(n => {
        const appearance = n.getAnimations().find(a => a.transitionProperty === 'opacity')
        if (!appearance) return null
        appearance.pause()
        appearance.currentTime = 72.5
        const midpoint = Number(getComputedStyle(n).opacity)
        appearance.finish()
        return [appearance.effect.getTiming().duration, midpoint]
      })
      assert.deepEqual(fade, [145, 0.5])
    }
    await click(row(before))
    await open(trigger)
    const popup = await menu.elementHandle()
    const first = await row(before).boundingBox()
    const last = await row(after).boundingBox()
    const positions = el => [...el.querySelectorAll('[role=option] .select-label')].map(n => [n.offsetLeft, n.offsetTop])
    const labels = await popup.evaluate(positions)
    if (!touch) {
      await row(after).hover()
      const y = await band.evaluate(n => {
        const motion = n.getAnimations().find(a => a.transitionProperty === 'transform')
        if (!motion) return null
        motion.pause()
        motion.currentTime = 200
        const y = n.getBoundingClientRect().top
        motion.finish()
        return y
      })
      assert.ok(Math.abs(y - (first.y + last.y) / 2) < 1)
      assert.equal(await row(before).getAttribute('aria-selected'), 'true')
    }
    if (combo) await click(row(after))
    else {
      await trigger.press('s')
      await trigger.press('Enter')
    }
    const timings = await popup.evaluate(el => el.getAnimations({ subtree: true }).map(a => {
      a.pause()
      const { duration, delay } = a.effect.getTiming()
      return [a.transitionProperty || a.animationName, duration, delay]
    }))
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
    assert.ok(await trigger.evaluate(n => n === document.activeElement))
    assert.ok(await popup.evaluate(el => el.inert && !el.matches(':popover-open')))
    assert.equal(combo ? await trigger.inputValue() : await trigger.innerText(), after)
    assert.deepEqual(timings.find(t => t[0] === 'transform'), ['transform', 270, 320])
    assert.ok(timings.some(([, duration, delay]) => duration === 400 && delay === 0))
    assert.ok(timings.some(([name, duration, delay]) => name === 'opacity' && duration === 145 && delay === 320))
    const seek = t => popup.evaluate((el, time) => {
      for (const a of el.getAnimations({ subtree: true })) a.currentTime = time
    }, t)
    for (const [time, progress] of [[0, 0], [100, 0.129], [200, 0.5], [300, 0.871]]) {
      await seek(time)
      assert.deepEqual(await popup.evaluate(positions), labels)
      const png = await page.screenshot({ clip: {
        x: Math.round(first.x + 10), y: Math.round(first.y), width: 1, height: Math.round(last.y + last.height - first.y),
      } })
      const painted = await page.evaluate(async ({ bytes, dark }) => {
        const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
        const ctx = new OffscreenCanvas(1, bitmap.height).getContext('2d')
        ctx.drawImage(bitmap, 0, 0)
        const pixels = ctx.getImageData(0, 0, 1, bitmap.height).data
        const ink = dark ? [250, 250, 250] : [29, 29, 33]
        return Array.from({ length: bitmap.height }, (_, y) => y)
          .filter(y => ink.every((v, i) => pixels[4 * y + i] === v))
      }, { bytes: [...png], dark: theme === 'dark' })
      assert.ok(Math.abs(painted.length - first.height) <= 1, time + ' ms · altezza della fascia ' + painted.length)
      assert.equal(painted.at(-1) - painted[0] + 1, painted.length)
      assert.ok(Math.abs(painted[0] - (last.y - first.y) * progress) <= 1, time + ' ms · posizione ' + painted[0])
    }
    await seek(400)
    const fading = await popup.evaluate(el => {
      const option = el.querySelector('[role=option]')
      return Number(getComputedStyle(option).opacity) * Number(getComputedStyle(option.closest('.select-options')).opacity)
    })
    assert.ok(fading > 0 && fading < 1)
    await open(trigger)
    assert.equal(await row(after).getAttribute('aria-selected'), 'true')
    assert.equal(await menu.evaluate(el => getComputedStyle(el).transform), 'none')
    await click(row(before))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.ok(await popup.evaluate(el => !el.offsetWidth && !el.getAnimations({ subtree: true }).length))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.ok(await popup.evaluate(el => !el.offsetWidth && !el.getAnimations({ subtree: true }).length))
    if (combo) {
      await open(trigger)
      await trigger.fill('ri')
      await settle()
      const results = await menu.getByRole('option').allInnerTexts()
      await click(row(after))
      assert.deepEqual(await popup.evaluate(el => [...el.querySelectorAll('[role=option]')].map(n => n.innerText)), results)
      assert.ok(await popup.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.effect.getTiming().duration === 400)))
      await page.emulateMedia({ forcedColors: 'active' })
      assert.ok(await popup.evaluate(el => !el.getAnimations({ subtree: true }).some(a => a.effect.getTiming().duration === 400)))
      await page.emulateMedia({ forcedColors: 'none' })
      assert.ok(await popup.evaluate(el => !el.getAnimations({ subtree: true }).some(a => a.effect.getTiming().duration === 400)))
    }
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(route, theme, width, height, 'OK')
}

try {
  for (const [theme, width, height] of [['dark', 1440, 960], ['light', 390, 844]]) {
    for (const route of ['select', 'select/due-livelli', 'combobox']) await check(route, theme, width, height)
  }
  await check('select/due-livelli', 'dark', 320, 740)
} finally {
  await browser.close()
  await server?.close()
}
