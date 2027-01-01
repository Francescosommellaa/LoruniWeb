// Run against the same production bundles as the component guides.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const route = '#fondamenti/movimento'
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
      await page.goto(base + route)
      await page.locator('article h1').waitFor()
      await page.evaluate(() => document.fonts.ready)
      const families = page.locator('.motion-family')
      assert.ok(await families.count() >= 6, 'famiglie dei componenti assenti')
      const examples = new Map()
      for (const family of await families.all()) {
        const choices = family.locator('.motion-choices button')
        assert.ok(await choices.count() >= 5)
        for (const button of await choices.all()) {
          await button.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
          if (touch) await button.tap()
          else await button.press('Enter')
          assert.equal(await button.getAttribute('aria-pressed'), 'true')
          assert.equal(await family.locator('.motion-choices [aria-pressed=true]').count(), 1)
          if (!touch) assert.ok(await button.evaluate(el => el === document.activeElement))
          const link = family.locator('p > a[data-inline]').first()
          const href = await link.getAttribute('href')
          assert.match(href, /^#componenti\/[\w-]+\/[\w-]+$/)
          assert.ok(!examples.has(href), 'esempio duplicato ' + href)
          assert.equal(await family.locator('.example-heading h2').getAttribute('id'), href.slice(1))
          assert.ok(await family.locator('.motion-live').evaluate(el =>
            [...el.querySelectorAll('button, input, a, svg, [role], canvas')].some(child =>
              child.getBoundingClientRect().width > 0 && child.getBoundingClientRect().height > 0)), href)
          const code = await family.locator('.example-frame > .loruni-collapse:last-child pre code').textContent()
          assert.ok(code.trim().length > 0)
          examples.set(href, code)
          assert.equal(new URL(page.url()).hash, route)
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), href)
        }
      }
      assert.ok(examples.size >= 34)
      const orientation = families.last()
      const line = orientation.getByRole('button', { name: 'Linea', exact: true })
      await line.press('Enter')
      const menu = orientation.locator('.navigation-horizontal')
      await menu.getByRole('link', { name: 'Carta' }).press('Enter')
      assert.equal(await menu.locator('[aria-current]').textContent(), 'Carta')
      assert.equal(new URL(page.url()).hash, route)
      await orientation.locator('.example-frame > .loruni-collapse:last-child .collapse-trigger').press('Enter')
      await orientation.locator('.example-frame > .loruni-collapse:last-child .collapse-panel').evaluate(el =>
        Promise.all(el.getAnimations().map(a => a.finished)))
      assert.ok(await orientation.locator('pre code').isVisible())
      const guide = orientation.locator('p > a[data-inline]').first()
      const href = await guide.getAttribute('href')
      await guide.press('Enter')
      await page.waitForURL(base + href)
      const original = page.locator('article .component-example').filter({ has: page.locator('h2[id="' + href.slice(1) + '"]') })
      assert.equal(await original.locator('pre code').textContent(), examples.get(href))
      assert.deepEqual(errors, [])
      await page.close()
      console.log(width, colorScheme, examples.size, 'esempi, scelta, focus, codice e navigazione OK')
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
