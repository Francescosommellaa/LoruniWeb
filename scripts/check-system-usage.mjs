import { linkReference } from './link-reference.mjs'
import { setTheme } from './studio-theme.mjs'
// Run after both builds, passing the installed Playwright module as the first argument.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4401)
const studio = await serve('studio', 4402)
const failures = []
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
    page.setDefaultTimeout(5000)
    page.on('pageerror', error => failures.push(error.message))
    page.on('console', message => { if (message.type() === 'error') failures.push(message.text()) })
    page.on('request', request => {
      const url = new URL(request.url())
      if (url.protocol !== 'data:' && !['http://127.0.0.1:4401', 'http://127.0.0.1:4402'].includes(url.origin))
        failures.push('Richiesta esterna ' + url.origin)
    })
    async function visible(control, owner) {
      await control.scrollIntoViewIfNeeded()
      assert.ok(await control.isVisible())
      assert.ok(await control.evaluate(el => {
        const box = el.getBoundingClientRect()
        return box.left >= 0 && box.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth
      }), control.toString())
      if (!await control.evaluate((el, selector) => !!el.closest(selector), owner))
        failures.push([width, page.url(), owner])
    }
    for (const path of ['/', '/privacy-policy', '/cookie-policy']) {
      await page.goto('http://127.0.0.1:4401' + path)
      const triggers = page.locator('button[aria-haspopup="dialog"]')
      const banner = page.locator('#cc-main button[aria-haspopup="dialog"]')
      if (path === '/') {
        await banner.waitFor()
        assert.equal(await banner.count(), 1)
        assert.equal(await banner.innerText(), 'Personalizza')
        await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
        await page.getByRole('dialog').waitFor({ state: 'hidden' })
      } else {
        assert.equal(await banner.count(), 0)
      }
      const buttons = page.locator('#root button[aria-haspopup="dialog"]')
      await buttons.first().waitFor()
      assert.equal(await buttons.count(), path === '/' ? 1 : 2)
      assert.equal(await page.locator('#root footer button[aria-haspopup="dialog"]').count(), 1)
      assert.equal(await triggers.count(), await buttons.count() + await banner.count())
      for (const button of await buttons.all()) {
        const footer = await button.evaluate(el => !!el.closest('footer'))
        await visible(button, '.loruni-button[data-variant="' + (footer ? 'ghost' : 'primary') + '"]')
        assert.equal(await button.innerText(), footer ? 'Preferenze cookie' : 'Apri le preferenze cookie')
        assert.ok((await button.boundingBox()).height >= 48)
        if (width < 700) await button.tap()
        else await button.press('Enter')
        const dialog = page.getByRole('dialog')
        await dialog.waitFor()
        assert.ok(await dialog.locator('.section__toggle:enabled').count() > 0)
        assert.equal(await dialog.locator('.section__toggle:enabled:checked').count(), 0)
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
      }
    }
    const open = hash => page.goto('http://127.0.0.1:4402/#' + hash)
    await open('componenti/link')
    await page.locator('.link-guide').waitFor()
    for (const link of await page.locator('.link-guide a').all()) await visible(link, '.loruni-link')
    await linkReference(page)
    const choices = page.getByRole('group', { name: 'Opzioni dell’anteprima' }).getByRole('checkbox')
    await choices.first().waitFor()
    assert.equal(await choices.count(), 3)
    for (const choice of await choices.all()) {
      await visible(choice, '.loruni-checkbox')
      await choice.press('Space')
      assert.ok(await choice.isChecked())
    }
    assert.equal(await page.locator('.link-preview [aria-disabled=true]:not([href])').count(), 3)
    await open('fondamenti/movimento')
    await setTheme(page, 'dark')
    await page.getByRole('button', { name: 'Vai al campo' }).click()
    const field = page.getByLabel('Nota di degustazione')
    await visible(field, '.loruni-field[data-surface=dark] .text-input')
    assert.ok(await field.evaluate(el => el === document.activeElement))
    await open('componenti/cursor')
    const slider = page.getByRole('slider', { name: 'Percentuale' })
    await visible(slider, '.loruni-slider')
    assert.equal(await slider.inputValue(), '50')
    await slider.press('ArrowRight')
    assert.equal(await slider.inputValue(), '55')
    assert.match(await page.locator('[data-preview=drag]').innerText(), /55%/)
    await page.close()
  }
  assert.deepEqual(failures, [])
  console.log('PASS · preferenze, Checkbox, TextInput e Slider a 1440, 390 e 320')
} finally {
  await browser.close()
  await studio.close()
  await site.close()
}
