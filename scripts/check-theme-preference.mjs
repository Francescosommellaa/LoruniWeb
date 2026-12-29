import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4401, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4401/#'
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 640]]) {
    const viewportOptions = { viewport: { width, height }, hasTouch: width < 700 }
    const context = await browser.newContext({ ...viewportOptions, colorScheme: 'dark', reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const key = 'loruni.studio.theme'
    const group = page.locator('header').getByRole('radiogroup', { name: 'Tema', exact: true })
    const options = ['Sistema', 'Chiaro', 'Scuro'].map(name => group.getByRole('radio', { name, exact: true }))
    const [system, light, toggle] = options
    const change = option => width < 700 ? option.tap() : option.click()
    const verify = async (surface, saved) => {
      await page.waitForFunction(value => document.documentElement.dataset.surface === value, surface, { timeout: 2500 })
      const dark = surface === 'dark'
      const selected = saved === 'light' ? light : saved === 'dark' ? toggle : system
      for (const option of options) assert.equal(await option.isChecked(), option === selected)
      assert.equal(await group.getAttribute('data-surface'), surface)
      const disk = await group.locator('.switch-thumb').boundingBox()
      const target = await selected.boundingBox()
      assert.ok(Math.abs(disk.x + disk.width / 2 - target.x - target.width / 2) < 1)
      assert.ok(Math.abs(disk.y + disk.height / 2 - target.y - target.height / 2) < 1)
      assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor),
        dark ? 'rgb(29, 29, 33)' : 'rgb(250, 250, 250)')
      assert.deepEqual(await page.evaluate(() => Object.entries(localStorage)), saved ? [[key, saved]] : [])
    }
    await page.goto(url + 'componenti/button')
    assert.equal(await group.count(), 1)
    for (const option of options) assert.ok(await option.isVisible())
    await verify('dark', null)
    await page.emulateMedia({ colorScheme: 'light' })
    await verify('light', null)
    await change(toggle)
    await verify('dark', 'dark')
    await page.reload()
    await verify('dark', 'dark')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.emulateMedia({ colorScheme: 'light' })
    await verify('dark', 'dark')
    await change(light)
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.reload()
    await verify('light', 'light')
    const second = await context.newPage()
    await second.goto(url + 'fondamenti/movimento')
    const other = second.locator('header input[type=radio][value=dark]')
    assert.equal(await other.isChecked(), false)
    await other.click()
    await verify('dark', 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await second.evaluate(k => localStorage.removeItem(k), key)
    await verify('light', null)
    await change(light)
    await verify('light', 'light')
    await change(system)
    await verify('light', null)
    await page.emulateMedia({ colorScheme: 'dark' })
    await verify('dark', null)
    await page.reload()
    await verify('dark', null)
    await page.emulateMedia({ colorScheme: 'light' })
    await verify('light', null)
    await second.close()
    await page.evaluate(k => localStorage.setItem(k, 'invalid'), key)
    await page.reload()
    await verify('light', 'invalid')
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage denied', 'SecurityError') },
    }))
    await page.reload()
    await change(toggle)
    assert.equal(await toggle.isChecked(), true)
    assert.equal(await page.locator('html').getAttribute('data-surface'), 'dark')
    await change(system)
    assert.ok(await system.isChecked())
    assert.equal(await page.locator('html').getAttribute('data-surface'), 'light')
    assert.deepEqual(errors, [])
    await context.close()
    console.log(width, 'sistema, scelta, ricarica, sostituzione, altra scheda, cancellazione e blocco OK')
  }
} finally {
  await browser.close()
  await server.close()
}
