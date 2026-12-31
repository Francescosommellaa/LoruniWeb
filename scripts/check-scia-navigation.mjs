import assert from 'node:assert/strict'
import { preview } from 'vite'
import { closeProfile, earthOnDark, freshPage, inkPixels, vermilion } from './link-browser.mjs'

const site = await preview({ preview: { host: '127.0.0.1', port: 4294, strictPort: true }, logLevel: 'error' })
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const mobile = width < 700
    const page = await freshPage({ viewport: { width, height }, hasTouch: mobile, reducedMotion: mobile ? 'reduce' : 'no-preference' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto('http://127.0.0.1:4294/')
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.waitForTimeout(1400)
    for (const [selector, hash] of [['.bar-scroll', '#bar'], ['#bar .bar-link', '#cocktail']]) {
      const link = page.locator(selector)
      const text = link.locator('.scia')
      const touchAction = el => getComputedStyle(el).touchAction
      assert.equal(await link.evaluate(touchAction), await page.locator('#contatti .bar-link').evaluate(touchAction))
      assert.equal(await inkPixels(text, vermilion), 0)
      assert.equal(await inkPixels(text, earthOnDark), 0)
      if (mobile) await link.tap()
      else {
        await link.hover()
        await page.waitForTimeout(400)
        assert.equal(await text.evaluate(el => getComputedStyle(el).getPropertyValue('--scia-progress').trim()), '1')
        await page.mouse.down()
        await page.waitForTimeout(230)
        assert.equal(await text.evaluate(el => getComputedStyle(el, '::after').height), '2px')
        await page.mouse.up()
      }
      await page.waitForURL('**/' + hash)
      await page.waitForSelector('#bar-nav a[aria-current=page][href="' + hash + '"]', { state: 'attached' })
      assert.equal(await page.locator('.loruni-bar [aria-current]').count(), 1)
      await page.goBack()
      await page.mouse.move(0, 0)
      await page.waitForTimeout(600)
      assert.equal(await inkPixels(text, vermilion), 0)
      assert.equal(await inkPixels(text, earthOnDark), 0)
      assert.equal(await link.getAttribute('aria-current'), null)
      assert.equal(await link.getAttribute('data-visited'), null)
    }
    assert.deepEqual(errors, [])
    console.log(width, 'Scia direzionale, posizione nel menu e ritorno senza Visited OK')
  }
} finally {
  await closeProfile()
  await site.close()
}
