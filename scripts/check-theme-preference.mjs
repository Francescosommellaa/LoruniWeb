import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4401, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4401/#'
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const options = { viewport: { width, height }, hasTouch: width < 700 }
    const context = await browser.newContext({ ...options, colorScheme: 'dark', reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const key = 'loruni.studio.theme'
    const toggle = page.locator('header').getByRole('switch', { name: 'Fondo scuro' })
    const change = () => width < 700 ? toggle.tap() : toggle.click()
    const verify = async (surface, saved) => {
      await page.waitForFunction(value => document.documentElement.dataset.surface === value, surface, { timeout: 2500 })
      const dark = surface === 'dark'
      assert.equal(await toggle.isChecked(), dark)
      assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor),
        dark ? 'rgb(29, 29, 33)' : 'rgb(250, 250, 250)')
      assert.deepEqual(await page.evaluate(() => Object.entries(localStorage)), saved ? [[key, saved]] : [])
    }
    await page.goto(url + 'componenti/button')
    await verify('dark', null)
    await page.emulateMedia({ colorScheme: 'light' })
    await verify('light', null)
    await change()
    await verify('dark', 'dark')
    await page.reload()
    await verify('dark', 'dark')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.emulateMedia({ colorScheme: 'light' })
    await verify('dark', 'dark')
    await change()
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.reload()
    await verify('light', 'light')
    const second = await context.newPage()
    await second.goto(url + 'fondamenti/movimento')
    const other = second.locator('header input[role=switch]')
    assert.equal(await other.isChecked(), false)
    await other.click()
    await verify('dark', 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await second.evaluate(k => localStorage.removeItem(k), key)
    await verify('light', null)
    await second.close()
    await page.evaluate(k => localStorage.setItem(k, 'invalid'), key)
    await page.reload()
    await verify('light', 'invalid')
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage denied', 'SecurityError') },
    }))
    await page.reload()
    await change()
    assert.equal(await toggle.isChecked(), true)
    assert.equal(await page.locator('html').getAttribute('data-surface'), 'dark')
    assert.deepEqual(errors, [])
    await context.close()
    console.log(width, 'sistema, scelta, ricarica, sostituzione, altra scheda, cancellazione e blocco OK')
  }
} finally {
  await browser.close()
  await server.close()
}
