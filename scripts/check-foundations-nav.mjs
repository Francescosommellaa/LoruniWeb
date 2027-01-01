import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { openFoundations } from './foundations-nav.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const url = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const titles = ['Colori', 'Tipografia', 'Gradienti', 'Spaziature', 'Raggi e bordi', 'Materiali', 'Dimensioni', 'Movimento', 'Marchio']

// Sample the fill inside the top padding and the inverse text within the same cell.
async function painted(menu, index) {
  const image = await menu.screenshot()
  const result = await menu.evaluate(async (nav, bytes) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    const dark = document.documentElement.dataset.surface === 'dark'
    const origin = nav.getBoundingClientRect()
    const selected = []
    for (const a of nav.querySelectorAll('a')) {
      const { x, y, width, height } = a.getBoundingClientRect()
      const left = Math.round(x - origin.x)
      const top = Math.round(y - origin.y)
      const fill = ctx.getImageData(left + width / 2, top + 6, 1, 1).data[0]
      if (dark ? fill < 200 : fill > 80) continue
      const text = ctx.getImageData(left + 8, top + 8, width - 16, height - 16).data
      const readable = text.some((channel, i) => i % 4 === 0 && (dark ? channel < 80 : channel > 200))
      selected.push([a.innerText, readable])
    }
    return selected
  }, [...image])
  assert.deepEqual(result, [[titles[index], true]], 'una sola cella evidenziata con testo a contrasto')
}

after(async () => { await browser.close(); await server?.close() })

async function scroll(page, menu, mobile) {
  const header = page.locator('header')
  const move = async delta => {
    // Wheel dispatch and the first scroll can be separated by a busy render.
    const observed = await page.evaluateHandle(() => ({
      result: new Promise(resolve => {
        const timeout = setTimeout(() => resolve(null), 3000)
        window.addEventListener('scroll', () => {
          clearTimeout(timeout)
          const durations = ['header', '.reader > nav'].map(selector => document.querySelector(selector)
            .getAnimations().find(a => a.transitionProperty === 'translate')?.effect.getTiming().duration)
          setTimeout(() => resolve(durations), 500)
        }, { once: true })
      }),
    }))
    await page.mouse.wheel(0, delta)
    const durations = await observed.evaluate(handle => handle.result)
    await observed.dispose()
    assert.deepEqual(durations, [300, 300], 'scorrimento effettivo e transizioni della testata e del menu')
    return (await menu.boundingBox()).y
  }
  const up = await move(480)
  const hidden = await header.boundingBox()
  assert.ok(hidden.y + hidden.height <= 0)
  const down = await move(-95)
  const visible = await header.boundingBox()
  assert.equal(visible.y, 0)
  if (mobile) {
    assert.equal(up, 0)
    assert.equal(down, visible.height)
  } else {
    assert.equal(down - up, 16, 'il menu laterale si solleva di Spacing 16')
    assert.ok(down > visible.height)
  }
  const moving = await menu.evaluate(nav => new Promise(resolve => {
    const timeout = setTimeout(() => resolve(false), 3000)
    window.addEventListener('scroll', () => {
      clearTimeout(timeout)
      const animation = nav.getAnimations().find(a => a.transitionProperty === 'translate')
      if (!animation) return resolve(false)
      animation.pause()
      animation.currentTime = 150
      resolve(true)
    }, { once: true })
    scrollBy({ top: 100, behavior: 'instant' })
  }))
  assert.ok(moving, 'movimento da interrompere')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal((await menu.boundingBox()).y, up)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await menu.evaluate(nav => nav.getAnimations().length), 0)
}

async function compact(page, menu, links) {
  const trigger = menu.getByRole('button')
  const panel = menu.locator('[popover]')
  const closed = async title => {
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
    assert.equal(await trigger.innerText(), title)
    assert.equal(await links.count(), 0)
    assert.equal(await page.locator('main h1').innerText(), title)
  }
  assert.equal(await trigger.count(), 1, 'selettore dei Fondamenti sotto la barra principale')
  await closed('Colori')
  const header = await page.locator('header').boundingBox()
  const bar = await menu.boundingBox()
  assert.equal(bar.y, header.y + header.height)
  assert.ok((await trigger.boundingBox()).height >= 48)
  await trigger.press('Enter')
  assert.equal(await panel.evaluate(el => el.getAnimations().find(a =>
    a.transitionProperty === 'transform')?.effect.getTiming().duration), 270, 'apertura di Select')
  await page.keyboard.press('Tab')
  assert.ok(await links.first().evaluate(a => a.matches(':focus-visible') && getComputedStyle(a).outlineWidth === '2px'))
  await page.keyboard.press('End')
  assert.ok(await links.last().evaluate(a => a === document.activeElement))
  await page.keyboard.press('Escape')
  await closed('Colori')
  assert.ok(await trigger.evaluate(b => b === document.activeElement))
  await openFoundations(page)
  await page.touchscreen.tap(2, 2)
  await closed('Colori')
  const slugs = ['colori', 'tipografia', 'gradienti', 'spaziature', 'raggi', 'materiali', 'dimensioni', 'movimento', 'marchio']
  for (const [i, id] of slugs.entries()) {
    await openFoundations(page)
    assert.deepEqual(await links.allInnerTexts(), titles)
    assert.deepEqual(await menu.locator('[aria-current=page]').allInnerTexts(), [titles[Math.max(0, i - 1)]])
    assert.ok(await links.evaluateAll(items => items.every(a => a.matches('a.navigation-link[href]') &&
      a.offsetHeight >= 48 && a.scrollWidth <= a.clientWidth)))
    if (i === 0) {
      await panel.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
      await painted(panel, 0)
      const box = await panel.boundingBox()
      assert.ok(box.y >= (await trigger.boundingBox()).y + 48 && box.y + box.height <= page.viewportSize().height)
    }
    await links.nth(i).tap()
    await page.waitForURL(url + '#fondamenti/' + id)
    await closed(titles[i])
    if (i === 4) await page.emulateMedia({ reducedMotion: 'reduce' })
    if (i >= 4) assert.equal(await menu.evaluate(nav => nav.getAnimations({ subtree: true }).length), 0)
  }
  await page.goBack()
  await closed('Movimento')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await scroll(page, menu, true)
  await openFoundations(page)
  await links.first().press('Enter')
  await page.waitForURL(url + '#fondamenti/colori')
  await closed('Colori')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}

for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
  test('Navigazione dei Fondamenti · ' + width, async t => {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    t.after(() => page.close())
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
    const menu = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
    const links = menu.getByRole('link')
    const layout = () => links.evaluateAll(items => items.map(a => [a.offsetLeft, a.offsetTop, a.offsetWidth, a.offsetHeight]))
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto(url + '#fondamenti')
      await menu.waitFor()
      await setTheme(page, theme)
      await page.evaluate(() => document.fonts.ready)
      if (touch) {
        await compact(page, menu, links)
        assert.deepEqual(errors, [])
        console.log(width, theme, 'PASS')
        continue
      }
      assert.deepEqual(await links.allInnerTexts(), titles)
      const before = await layout()
      assert.equal(new Set(before.map(box => box[0])).size, 1)
      assert.ok(await links.evaluateAll(items => document.documentElement.scrollWidth <= innerWidth &&
        items.every(a => a.matches('a.navigation-link[href]') && a.offsetHeight >= 48 &&
          a.checkVisibility({ opacityProperty: true }) && a.scrollWidth <= a.clientWidth)))
      const current = async index => {
        assert.deepEqual(await menu.locator('[aria-current=page]').allInnerTexts(), [titles[index]])
        assert.equal(await page.locator('main h1').innerText(), titles[index])
        assert.deepEqual(await layout(), before)
      }
      await current(0)
      await painted(menu, 0)
      await links.nth(1).focus()
      await page.keyboard.press('Shift+Tab')
      assert.ok(await links.first().evaluate(a => a.matches(':focus-visible') && getComputedStyle(a).outlineWidth === '2px'))
      await links.last().click()
      await page.waitForURL(url + '#fondamenti/marchio')
      const timing = await menu.evaluate(nav => {
        const slide = nav.getAnimations({ subtree: true }).find(a => a.transitionProperty === 'clip-path')
        if (!slide) return null
        slide.pause()
        slide.currentTime = 200
        return [slide.effect.getTiming().duration, slide.effect.getTiming().easing]
      })
      assert.deepEqual(timing, [400, 'ease-in-out'], 'Fondamenti deve scorrere come il menu verticale di NavigationLink')
      await current(8)
      await painted(menu, 4)
      await page.goBack()
      await current(0)
      await menu.evaluate(nav => {
        const reverse = nav.getAnimations({ subtree: true }).find(a => a.transitionProperty === 'clip-path')
        if (!reverse) throw Error('Inversione assente nella cronologia')
        return reverse.finished
      })
      await painted(menu, 0)
      await links.nth(5).press('Enter')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await current(5)
      await painted(menu, 5)
      await links.nth(6).press('Enter')
      await current(6)
      await painted(menu, 6)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await menu.evaluate(nav => nav.getAnimations({ subtree: true }).length), 0)
      await links.nth(7).press('Enter')
      await page.waitForURL(url + '#fondamenti/movimento')
      await scroll(page, menu, false)
      assert.deepEqual(errors, [])
      console.log(width, theme, 'PASS')
    }
  })
}
