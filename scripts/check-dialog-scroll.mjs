import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4693, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4693/'
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
after(async () => { await browser.close(); await server?.close() })

const settle = locator => locator.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
const geometry = trigger => trigger.evaluate(el => {
  const box = node => {
    const { x, y, width, height } = node.getBoundingClientRect()
    return [x, y, width, height]
  }
  return [scrollY, box(el), box(el.closest('section')), box(el.closest('article')), box(document.querySelector('header'))]
})

for (const sheet of [true, false]) {
  const route = sheet ? 'foglio' : 'destructive-action-modal'
  const selector = sheet ? 'dialog.loruni-foglio' : 'dialog.destructive-action-modal'

  async function setup(t, width, height, theme, touch = false) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    page.setDefaultTimeout(6000)
    t.after(() => page.close())
    await page.goto(base + '#componenti/' + route)
    await setTheme(page, theme)
    const triggers = page.locator('article .example-row button[aria-haspopup=dialog]')
    await triggers.first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    await settle(page.locator('article'))
    assert.equal(await triggers.count(), sheet ? 3 : 4)
    return { page, triggers }
  }

  for (const width of [1440, 768, 767, 390]) {
    test(route + ' · sfondo ' + width, async t => {
      const touch = width === 390
      const { page, triggers } = await setup(t, width, touch ? 844 : 960, width === 767 ? 'dark' : 'light', touch)
      for (const [i, trigger] of (await triggers.all()).entries()) {
        const panel = page.locator(selector).nth(i)
        await trigger.evaluate(async el => {
          el.scrollIntoView({ block: 'center', behavior: 'instant' })
          // Give PageScroll the scroll event and the following paint before measuring its header.
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          await Promise.all(document.querySelector('header').getAnimations().map(a => a.finished))
        })
        const before = await geometry(trigger)
        if (touch) await trigger.tap()
        else await trigger.click()
        await panel.waitFor()
        assert.deepEqual(await geometry(trigger), before)
        await settle(panel)
        assert.deepEqual(await geometry(trigger), before)
        const modal = !sheet || width < 768
        assert.equal(await panel.evaluate(el => el.matches(':modal')), modal)
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY === 'hidden'), modal)
        await page.keyboard.press('Escape')
        assert.deepEqual(await geometry(trigger), before)
        await settle(panel)
        assert.deepEqual(await geometry(trigger), before)
        assert.ok(await trigger.evaluate(el => el === document.activeElement))
      }
    })
  }

  for (const theme of ['light', 'dark']) {
    test(route + ' · Brace ' + theme + ' a 640 × 260', async t => {
      const { page, triggers } = await setup(t, 640, 260, theme)
      const index = sheet ? 1 : 0
      const trigger = triggers.nth(index)
      const panel = page.locator(selector).nth(index)
      await trigger.click()
      await settle(panel)
      const body = panel.locator(sheet ? '.foglio-body' : '.brace').first()
      const region = await body.count() ? body : panel
      const gutter = () => region.evaluate(el => el.offsetWidth - el.clientWidth - 2 * el.clientLeft)
      assert.equal(await gutter(), 3)
      assert.ok(await region.evaluate(el => el.matches('.brace') && el.scrollHeight > el.clientHeight &&
        el.scrollWidth <= el.clientWidth && getComputedStyle(el, '::-webkit-scrollbar-thumb').backgroundColor === 'rgb(231, 69, 29)'))
      assert.equal(await region.getAttribute('data-surface'), theme)
      await region.evaluate(el => { el.scrollTop = 0 })
      const anchor = panel.locator(sheet ? '.foglio-body p' : 'h2').first()
      const start = await anchor.boundingBox()
      const { x, y, width, height } = await region.boundingBox()
      const right = x + width - 2
      await page.mouse.move(right, y + 34)
      await settle(region)
      assert.equal(await gutter(), 6)
      assert.deepEqual(await anchor.boundingBox(), start)
      await page.mouse.down()
      await page.mouse.move(right, y + height - 4, { steps: 10 })
      await page.mouse.up()
      assert.ok(await panel.evaluate(el => el.open))
      assert.ok(await region.evaluate(el => el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1))
      assert.ok(await panel.locator(sheet ? '.foglio-heading' : '.destructive-warning').evaluate(el => {
        const box = el.getBoundingClientRect()
        return box.top >= 0 && box.bottom <= innerHeight && el.contains(document.elementFromPoint(box.x + 10, box.y + 10))
      }))
      await page.mouse.move(8, 8)
      await settle(region)
      assert.equal(await gutter(), 3)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.mouse.move(right, y + 34)
      assert.equal(await gutter(), 6)
      assert.equal(await region.evaluate(el => el.getAnimations().length), 0)
      await page.keyboard.press('Escape')
      assert.ok(await trigger.evaluate(el => el === document.activeElement))
    })
  }
}
