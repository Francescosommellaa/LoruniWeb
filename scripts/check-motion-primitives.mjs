// Run after studio:compile. The guide's own code is separately checked by check-motion-catalog.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const colorScheme of ['light', 'dark']) {
      const touch = width < 700
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, colorScheme,
        reducedMotion: colorScheme === 'dark' ? 'reduce' : 'no-preference' })
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
      await page.goto(base + '#fondamenti/movimento')
      await page.locator('.motion-family').first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.locator('.motion-family .motion-reuse').count() >= 6, 'Mancano le primitive')
      const activate = async button => {
        await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        if (touch) await button.tap()
        else await button.press('Enter')
      }
      const paths = new Set()
      for (const family of await page.locator('.motion-family').all()) {
        const panel = family.locator('.motion-reuse')
        const trigger = panel.locator('.collapse-trigger')
        await activate(trigger)
        await panel.locator('.collapse-panel').evaluate(n => Promise.all(n.getAnimations().map(a => a.finished)))
        for (const choice of await family.locator('.motion-choices button').all()) {
          await activate(choice)
          const name = await choice.innerText()
          const example = await family.locator('.example-heading h2').getAttribute('id')
          assert.equal(await panel.getAttribute('data-example'), example, name)
          assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
          const code = panel.locator('pre code')
          assert.ok(await code.isVisible(), name)
          assert.match(await code.innerText(), /motion[/-]|elastic-indicator|elastic-choice/, name)
          assert.notEqual(await code.innerText(), await family.locator('.example-frame > .loruni-collapse:last-child pre code').textContent())
          assert.ok(await panel.locator('p').first().isVisible())
          assert.ok(await panel.getByRole('button', { name: /Copia codice/ }).isVisible())
          assert.ok(await panel.evaluate(n => n.scrollWidth <= n.clientWidth && document.documentElement.scrollWidth <= innerWidth), name)
          paths.add(example)
        }
        await activate(trigger)
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
      }
      assert.ok(paths.size >= 34)
      assert.deepEqual(errors, [])
      console.log(width, colorScheme, paths.size, 'contratti di riuso, codice e geometria OK')
      await page.close()
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
