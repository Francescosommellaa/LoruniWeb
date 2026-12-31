import { freshExample, setTheme } from './studio-theme.mjs'
// After both builds, pass the path to the existing Playwright installation.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4326, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4326/#componenti'
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    await page.goto(url)
    await page.getByRole('heading', { level: 1, name: 'Componenti' }).waitFor()
    assert.equal(await page.getByRole('link', { name: 'BackToTop', exact: true }).count(), 0)
    const entry = page.getByRole('link', { name: 'Action Button', exact: true })
    assert.equal(await entry.count(), 1, 'Action Button nell’indice dei componenti')
    if (touch) await entry.tap()
    else await entry.click()
    await page.waitForURL(url + '/action-button')
    await page.getByRole('heading', { level: 1, name: 'Action Button' }).waitFor()
    const heading = page.getByRole('heading', { level: 2, name: 'BackToTop', exact: true })
    await heading.waitFor()
    await page.waitForTimeout(500)
    const regions = page.locator('article .return-study [role=region]')
    assert.equal(await regions.count(), 1)
    const positions = () => regions.evaluateAll(nodes => [scrollY, ...nodes.map(node => node.scrollTop)])
    for (const surface of ['light', 'dark']) {
      if (/scuro|dark/.test(surface)) await freshExample(page)
      await setTheme(page, surface)
      const region = regions
      assert.equal(await region.getAttribute('data-surface'), surface)
      await region.evaluate(el => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
      const button = region.getByRole('button', { name: 'Torna in alto' })
      await region.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.waitForTimeout(450)
      const before = await positions()
      assert.ok(before[1] > 0)
      const shape = () => button.evaluate(el => {
        const style = getComputedStyle(el, '::after')
        return [parseFloat(style.width), parseFloat(style.height), Number(getComputedStyle(el.querySelector('.button-content')).opacity)]
      })
      if (!touch) {
        const [w, h, opacity] = await shape()
        assert.ok(w >= 96 && h === 4 && opacity === 0)
        await button.hover()
        await page.waitForTimeout(420)
      }
      assert.deepEqual(await shape(), [48, 48, 1])
      if (touch) await button.tap()
      else await button.click()
      await page.waitForTimeout(110)
      const middle = (await positions())[1]
      assert.ok(middle > 0 && middle < before[1], 'risalita graduale')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForTimeout(90)
      before[1] = 0
      assert.deepEqual(await positions(), before, 'solo la regione attivata torna in cima')
      assert.ok(await region.evaluate(el => el === document.activeElement))
      await page.keyboard.press('End')
      await page.waitForTimeout(400)
      await page.keyboard.press('Tab')
      assert.ok(await button.evaluate(el => el.matches(':focus-visible')))
      assert.deepEqual(await shape(), [48, 48, 1])
      await page.keyboard.press('Enter')
      await page.waitForTimeout(70)
      assert.deepEqual(await positions(), before, 'ritorno da tastiera')
      assert.equal(page.url(), url + '/action-button')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.goto(url + '/back-to-top')
    await page.waitForFunction(() => document.activeElement?.id === 'componenti/action-button/back-to-top')
    assert.ok(await heading.evaluate(el => el.getBoundingClientRect().top >= 0 && el.getBoundingClientRect().bottom <= innerHeight))
    assert.deepEqual(errors, [])
    console.log('BackToTop', width, 'chiaro, scuro, focus e movimento ridotto OK')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
