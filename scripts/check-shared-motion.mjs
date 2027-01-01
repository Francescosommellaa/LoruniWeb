import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { after, test } from 'node:test'
import { preview } from 'vite'
import { paintedRow } from './painted-row.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
after(async () => { await browser.close(); await server?.close() })

const settle = el => el.evaluate(n => Promise.all(n.getAnimations({ subtree: true }).map(a => a.finished)))
const frame = (band, fraction) => band.evaluate((el, t) => {
  const a = el.getAnimations().find(a => a.transitionProperty === 'transform')
  if (!a) throw Error('Spostamento del fondo assente')
  a.pause()
  const { duration, easing } = a.effect.getTiming()
  a.currentTime = duration * t
  return { y: el.getBoundingClientRect().top, duration, easing }
}, fraction)
const near = (a, b) => assert.ok(Math.abs(a - b) < 1, a + ' invece di ' + b)

async function explore(page, menu) {
  const links = menu.locator('a')
  const current = menu.locator('a[aria-current]')
  const target = await current.evaluate(a => a === a.parentElement.querySelector('a')) ? links.last() : links.first()
  const band = menu.locator('.motion-highlight')
  await settle(menu)
  const href = await current.getAttribute('href')
  const rest = await paintedRow(target)
  const active = await paintedRow(current)
  const origin = await current.boundingBox()
  const end = await target.boundingBox()
  await target.hover()
  assert.equal(await band.count(), 1, 'fondo mobile condiviso con Select')
  const start = await frame(band, 0)
  assert.deepEqual([start.duration, start.easing], [400, 'ease-in-out'])
  near(start.y, origin.y)
  assert.equal(await paintedRow(target), rest, 'il fondo non compare sulla destinazione')
  const mid = await frame(band, .5)
  near(mid.y, (origin.y + end.y) / 2)
  const middle = links.nth(Math.floor(await links.count() / 2))
  const intermediate = await links.count() > 2 ? await paintedRow(middle) : null
  assert.equal(await paintedRow(current), active)
  await page.mouse.move(1, 1)
  near((await frame(band, 0)).y, mid.y)
  const back = await frame(band, .5)
  near(back.y, (mid.y + origin.y) / 2)
  await target.hover()
  near((await frame(band, 0)).y, back.y)
  await band.evaluate(n => n.getAnimations().forEach(a => a.finish()))
  const hover = await paintedRow(target)
  assert.notEqual(hover, rest)
  if (intermediate) assert.equal(intermediate, hover)
  assert.equal(await current.getAttribute('href'), href)
  assert.deepEqual(await target.boundingBox(), end)
  await page.mouse.move(1, 1)
  const returning = await frame(band, .5)
  assert.equal(returning.duration, 400)
  near(returning.y, mid.y)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await band.waitFor({ state: 'hidden' })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await band.evaluate(n => n.getAnimations().length), 0)
  assert.equal(await paintedRow(target), rest)
  assert.equal(await paintedRow(current), active)
}

for (const colorScheme of ['light', 'dark']) {
  for (const [view, width] of [['guida', 1440], ['indice', 1440], ['compatto', 390], ['destinazioni', 1440], ['movimento', 1440], ['tocco', 320]]) {
    test(view + ' · ' + colorScheme, async t => {
      const touch = view === 'tocco'
      const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 960 : 844 }, colorScheme, hasTouch: touch })
      t.after(() => page.close())
      page.setDefaultTimeout(4500)
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      const example = view === 'guida' || touch
      const route = example ? '#componenti/navigation-link' : view === 'movimento' ? '#fondamenti/movimento' : '#fondamenti/colori'
      await page.goto(base + route)
      await page.locator('article h1').waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
      if (view === 'destinazioni') await page.locator('.switcher button').click()
      if (view === 'compatto') await page.locator('.compact-nav button').click()
      const menu = page.locator(view === 'destinazioni' ? '#destinations' : view === 'compatto' ? '.compact-nav [popover]' :
        example || view === 'movimento' ? 'article .navigation-preview .vertical-menu' : '.reader > .vertical-menu')
      assert.equal(await menu.count(), 1, 'menu reale nella pagina')
      if (example || view === 'movimento') await menu.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
      if (touch) {
        await menu.locator('a').first().tap()
        await menu.evaluate(async nav => {
          // A touch release can reverse pressed colors before their first transition ends.
          const animations = () => nav.getAnimations({ subtree: true })
          await Promise.all(animations().map(a => a.finished.catch(error => {
            if (error.name !== 'AbortError' || !['background-color', 'color'].includes(a.transitionProperty)) throw error
          })))
          await Promise.all(animations().map(a => a.finished))
          if (animations().length) throw Error('Menu ancora in movimento')
        })
        assert.equal(await menu.locator('[aria-current]').innerText(), 'Carta')
        assert.equal(await menu.locator('.motion-highlight:visible').count(), 0)
      } else await explore(page, menu)
      if (view === 'movimento') {
        await menu.locator('a').first().click()
        assert.equal(await menu.locator('[aria-current]').innerText(), 'Carta')
        assert.equal(new URL(page.url()).hash, route)
        const study = page.locator('article .motion-library')
        await study.getByRole('button', { name: 'Apri esempio' }).click()
        const dialog = page.locator('dialog.loruni-modal[open]')
        await dialog.waitFor()
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        await study.getByRole('button', { name: 'Avanza' }).click()
        assert.equal(await study.getByRole('progressbar').getAttribute('aria-valuenow'), '75')
        assert.ok(await study.locator('.misura-pie').isVisible())
        assert.equal(await study.locator('.motion-highlight').count(), 1)
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      assert.deepEqual(errors, [])
    })
  }
}
