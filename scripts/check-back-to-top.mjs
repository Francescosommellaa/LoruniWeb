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
    const entry = page.getByRole('link', { name: 'BackToTop', exact: true })
    assert.equal(await entry.count(), 1, 'BackToTop nell’indice dei componenti')
    if (touch) await entry.tap()
    else await entry.click()
    await page.waitForURL(url + '/back-to-top')
    await page.getByRole('heading', { level: 1, name: 'BackToTop' }).waitFor()
    await page.waitForTimeout(500)
    const regions = page.locator('article [role=region]')
    assert.equal(await regions.count(), 2)
    const positions = () => regions.evaluateAll(nodes => [scrollY, ...nodes.map(node => node.scrollTop)])
    for (const i of [0, 1]) {
      const region = regions.nth(i)
      const button = region.getByRole('button', { name: 'Torna in alto' })
      await region.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.waitForTimeout(450)
      const before = await positions()
      assert.ok(before[i + 1] > 0)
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
      const middle = (await positions())[i + 1]
      assert.ok(middle > 0 && middle < before[i + 1], 'risalita graduale')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForTimeout(90)
      before[i + 1] = 0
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
      assert.equal(page.url(), url + '/back-to-top')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log('BackToTop', width, 'chiaro, scuro, focus e movimento ridotto OK')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
