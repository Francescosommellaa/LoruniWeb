import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4483, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4483/') + '#componenti/navigation-link'

// Read the painted band away from the labels and the rounded corners.
async function band(menu) {
  const png = await menu.screenshot()
  return menu.evaluate(async (nav, bytes) => {
    const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(Math.floor(img.width / 2), 0, 1, img.height)
    const dark = document.documentElement.dataset.surface === 'dark'
    // Impulso Soft now uses the same neutral as the selection. Only its
    // exact two-pixel strokes, two pixels outside the link, are separate.
    const focus = nav.querySelector('a:focus-visible')
    const ring = new Set()
    if (focus) {
      const top = focus.offsetTop
      const bottom = top + focus.offsetHeight
      for (const y of [top - 4, top - 3, bottom + 2, bottom + 3]) {
        if (y >= 0 && y < img.height) ring.add(y)
      }
    }
    const rows = []
    for (let y = 0; y < img.height; y++) {
      const rgb = data.subarray(4 * y, 4 * y + 3)
      if (ring.has(y)) {
        const ink = dark ? '250,250,250' : '29,29,33'
        if (rgb.join() !== ink) throw Error('Contorno di focus assente o errato alla riga ' + y)
        continue
      }
      if (rgb.every(channel => dark ? channel > 200 : channel < 80)) rows.push(y)
    }
    return [rows[0], rows.length, rows.at(-1)]
  }, [...png])
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
    const menu = page.locator('.navigation-preview nav')
    const links = menu.locator('a')
    for (const theme of ['light', 'dark']) {
      await page.goto(url)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await menu.waitFor()
      await setTheme(page, theme)
      await menu.evaluate(async nav => {
        await document.fonts.ready
        nav.scrollIntoView({ block: 'center', behavior: 'instant' })
      })
      const boxes = () => links.evaluateAll(items => items.map(a => [a.offsetTop, a.offsetHeight, a.offsetWidth]))
      const before = await boxes()
      const step = before[1][0] - before[0][0]
      const h = before[0][1]
      const current = async label => {
        assert.deepEqual(await menu.locator('[aria-current=page]').allTextContents(), [label])
        assert.equal(page.url(), url)
        assert.deepEqual(await boxes(), before)
      }
      const check = async top => {
        const [y, count, end] = await band(menu)
        assert.ok(Math.abs(y - top) <= 1 && Math.abs(count - h) <= 1 && end - y + 1 === count,
          JSON.stringify({ width, theme, top, y, count, end }))
      }
      await current('Orari')
      await check(2 * step)
      if (width < 700) await links.first().tap()
      else await links.first().click()
      await current('Carta')
      const timing = await menu.evaluate(nav => {
        const motion = nav.getAnimations({ subtree: true }).find(a => a instanceof CSSTransition &&
          ['clip-path', 'transform'].includes(a.transitionProperty))
        if (!motion) return null
        motion.pause()
        motion.currentTime = 200
        return [motion.effect.getTiming().duration, motion.effect.getTiming().easing]
      })
      assert.deepEqual(timing, [400, 'ease-in-out'], 'stessa transizione della barra')
      await check(step)
      await links.last().press('Enter')
      await current('Orari')
      // Touch release can retarget the pressed colour during the reversal.
      await menu.evaluate(async nav => {
        const animations = () => nav.getAnimations({ subtree: true })
        const pending = animations()
        const slide = pending.find(a => a.transitionProperty === 'clip-path')
        if (!slide) throw Error('Inversione assente')
        await Promise.all(pending.map(a => a.finished.catch(error => {
          if (error.name !== 'AbortError' || !['background-color', 'color'].includes(a.transitionProperty)) throw error
        })))
        await Promise.all(animations().map(a => a.finished))
        if (animations().length) throw Error('Menu ancora in movimento')
      })
      await check(2 * step)
      assert.ok(await links.last().evaluate(a => a.matches(':focus-visible') &&
        getComputedStyle(a).outlineWidth === '2px' && getComputedStyle(a).outlineStyle === 'solid'))
      await links.first().press('Enter')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await current('Carta')
      await check(0)
      await links.nth(1).press('Enter')
      await current('Eventi')
      await check(step)
      await links.last().press('Enter')
      await check(2 * step)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await menu.evaluate(nav => nav.getAnimations({ subtree: true }).length), 0)
      console.log(width, theme, 'PASS')
    }
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
