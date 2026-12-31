import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4661, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4661/'
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
after(async () => { await browser.close(); await server?.close() })

const settle = node => node.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))

async function setup(t, width, theme, index) {
  const page = await browser.newPage({ viewport: { width, height: 960 }, hasTouch: width < 700 })
  t.after(() => page.close())
  await page.goto(base + '#componenti/modal')
  await setTheme(page, theme)
  const trigger = page.locator('.modal-guide button[aria-haspopup=dialog]').nth(index)
  const panel = page.locator('dialog.loruni-modal').nth(index)
  await trigger.evaluate(async el => {
    await document.fonts.ready
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
  await settle(page.locator('article'))
  return { page, trigger, panel }
}

for (const width of [1440, 768, 390]) {
  test(width + ' px · il blocco dello sfondo conserva posizione e larghezza', async t => {
    const { page, trigger, panel } = await setup(t, width, 'light', 1)
    const geometry = () => trigger.evaluate(el => {
      const box = node => {
        const { x, y, width, height } = node.getBoundingClientRect()
        return [x, y, width, height]
      }
      return [scrollY, box(el), box(el.closest('article')), box(el.closest('section'))]
    })
    const start = await geometry()
    await trigger.click()
    assert.deepEqual(await geometry(), start)
    await settle(panel)
    assert.deepEqual(await geometry(), start)
    await page.keyboard.press('Escape')
    assert.deepEqual(await geometry(), start)
    await settle(panel)
    assert.deepEqual(await geometry(), start)
  })
}

for (const theme of ['light', 'dark']) {
  test(theme + ' · Brace nel corpo, trascinamento senza spostare titolo, testo o azioni', async t => {
    const { page, trigger, panel } = await setup(t, 768, theme, 1)
    await trigger.click()
    await settle(panel)
    const body = panel.locator('.modal-body')
    const fixed = () => Promise.all([panel.locator('h2').boundingBox(), panel.getByText('Fine').boundingBox()])
    const gutter = () => body.evaluate(el => el.offsetWidth - el.clientWidth)
    const first = body.locator('p').first()
    const before = await first.boundingBox()
    const ends = await fixed()
    assert.equal(await gutter(), 3)
    assert.equal(await body.getAttribute('data-surface'), theme)
    assert.ok(await body.evaluate(el => el.matches('.brace.brace-window') && el.scrollHeight > el.clientHeight))
    const { x, y, width, height } = await body.boundingBox()
    await page.mouse.move(x + width - 1, y + 24)
    await settle(body)
    assert.equal(await gutter(), 6)
    assert.deepEqual(await first.boundingBox(), before)
    await page.mouse.down()
    await page.mouse.move(x + width - 1, y + height - 2, { steps: 10 })
    await page.mouse.up()
    assert.ok(await body.evaluate(el => el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1))
    assert.deepEqual(await fixed(), ends)
    await page.mouse.move(8, 8)
    await settle(body)
    assert.equal(await gutter(), 3)
    await body.press('Home')
    await page.waitForFunction(() => document.querySelector('dialog[open] .modal-body').scrollTop === 0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.mouse.move(x + width - 1, y + 24)
    assert.equal(await gutter(), 6)
    assert.equal(await body.evaluate(el => el.getAnimations().length), 0)
  })
}

for (const property of ['opacity', 'transform']) {
  test('768 px · uscita con due fotogrammi di ritardo su ' + property, async t => {
    const { trigger, panel } = await setup(t, 768, 'light', 0)
    await trigger.press('Enter')
    await settle(panel)
    await panel.evaluate(async (el, property) => {
      el.querySelector('.action-close').click()
      if (el.open || document.activeElement.getAttribute('aria-controls') !== el.id) throw Error('Focus in ritardo')
      const animations = el.getAnimations()
      const exit = animations.find(a => a.transitionProperty === property)
      if (!exit || exit.effect.getTiming().duration !== 180) throw Error('Uscita assente o durata diversa')
      // Make the last visual frame arrive after the nominal display/overlay deadline.
      exit.currentTime -= 34
      await Promise.all(animations.map(a => a.finished))
      if (getComputedStyle(el).display !== 'none') throw Error('Pannello ancora presente')
    }, property)
  })
}
