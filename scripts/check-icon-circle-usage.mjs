import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const settle = locator => locator.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
const disc = '.loruni-icon-circle'

async function verify(scope, variant, diameter) {
  const icon = scope.locator(disc)
  assert.equal(await icon.count(), 1, String(scope))
  assert.ok(await icon.isVisible())
  const box = await icon.evaluate(n => {
    const css = getComputedStyle(n)
    const b = n.getBoundingClientRect()
    return [b.width, b.height, b.width + parseFloat(css.marginLeft) + parseFloat(css.marginRight),
      css.boxShadow !== 'none', n.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
      b.left >= 8 && b.right <= innerWidth - 8, n.tabIndex < 0, n.getAttribute('aria-hidden'), n.getAnimations().length]
  })
  assert.deepEqual(box, [diameter - 16, diameter - 16, diameter, true, true, true, true, 'true', 0])
  assert.ok(await icon.evaluate((n, v) => n.classList.contains('icon-circle-' + v), variant))
  if (!await icon.locator('image').count()) {
    const c = await paint(icon)
    assert.ok(ratio(c.ink, c.fill) >= 4.5, JSON.stringify(c))
  }
}

async function notifications(page, activate) {
  for (const [id, variant] of [['base'], ['successo', 'success'], ['avviso', 'warning'], ['errore', 'error']]) {
    const demo = page.locator('[aria-labelledby="componenti/toast/' + id + '"] .example-row')
    await activate(demo.getByRole('button').first())
    const toast = demo.locator('.loruni-toast:popover-open')
    await toast.waitFor()
    await settle(toast)
    if (variant) {
      await verify(toast, variant, 32)
      assert.ok(await toast.evaluate(el => {
        const glyph = el.querySelector('svg.loruni-icon-circle').getBoundingClientRect()
        const text = el.querySelector('.toast-message').getBoundingClientRect()
        return glyph.right + 8 < text.left && el.scrollWidth <= el.clientWidth
      }))
    } else assert.equal(await toast.locator(disc).count(), 0)
    await page.keyboard.press('Escape')
    await toast.waitFor({ state: 'detached' })
  }
}

async function recovery(page, activate) {
  const demo = page.locator('[aria-labelledby="componenti/error/card-azione"] [aria-live="polite"]')
  const retry = demo.getByRole('button', { name: 'Riprova' })
  const reset = demo.getByRole('button', { name: 'Mostra errore' })
  const icon = demo.locator(disc)
  await settle(icon)
  const gap = () => demo.evaluate(el => el.querySelector('h3').getBoundingClientRect().top -
    el.querySelector('svg').getBoundingClientRect().bottom)
  const original = await gap()
  // The button locator can resolve after the entire 210 ms entrance.
  const entrance = await demo.evaluateHandle(el => {
    const samples = []
    function measure(event) {
      if (event.propertyName !== 'scale' || !event.target.matches('.icon-circle-success')) return
      el.removeEventListener('transitionrun', measure)
      const svg = event.target
      const scale = svg.getAnimations().find(a => a.transitionProperty === 'scale')
      scale.pause()
      samples.push(scale.effect.getTiming().duration)
      const width = parseFloat(getComputedStyle(svg).width)
      for (const ms of [0, 105, 210]) {
        scale.currentTime = ms
        samples.push(Number((svg.getBoundingClientRect().width / width).toFixed(3)))
      }
    }
    el.addEventListener('transitionrun', measure)
    return samples
  })
  await activate(retry)
  await reset.waitFor()
  assert.equal(await demo.locator('.icon-circle-success').count(), 1)
  await page.waitForFunction(samples => samples.length === 4, entrance, { timeout: 3000 })
  assert.deepEqual(await entrance.jsonValue(), [210, .91, .955, 1])
  await entrance.dispose()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await verify(demo, 'success', 48)
  assert.equal(await gap(), original)
  await activate(reset)
  assert.ok(await retry.isVisible())
  assert.equal(await icon.evaluate(el => el.getAnimations().length), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await icon.evaluate(el => el.getAnimations().length), 0)
  assert.equal(await page.locator('.loruni-error[data-size] ' + disc).count(), 0)
}

async function favorites(page, activate) {
  const demo = page.locator('[aria-labelledby="componenti/empty-state/azione"] .empty-state-demo')
  const copy = demo.locator('.empty-state-copy')
  await settle(copy)
  await verify(copy, 'neutral', 48)
  assert.match(await copy.locator('svg image').getAttribute('href'), /bookmark-outline-color/)
  await activate(demo.getByRole('button', { name: 'Salva Luna' }))
  assert.equal(await demo.locator(disc).count(), 0)
  await activate(demo.getByRole('button', { name: 'Rimuovi Luna' }))
  assert.deepEqual(await copy.evaluate(el => el.getAnimations({ subtree: true }).map(a => a.transitionProperty)), ['translate'])
  await page.emulateMedia({ forcedColors: 'active' })
  assert.ok(await copy.locator(disc).evaluate(el => getComputedStyle(el).outlineStyle === 'solid' &&
    el.parentElement.parentElement.getAnimations({ subtree: true }).length === 0))
  await page.emulateMedia({ forcedColors: 'none' })
}

async function uploads(page, activate) {
  const drop = page.locator('[data-upload=deposito] .upload-trigger').first()
  await verify(drop, 'neutral', 40)
  const disabled = page.locator('[data-upload=deposito] .upload-trigger:disabled').first()
  assert.ok(await disabled.locator(disc).isVisible())
  assert.equal(await disabled.locator(disc).evaluate(el => getComputedStyle(el).color),
    await disabled.evaluate(el => getComputedStyle(el).color))
  const grid = page.locator('[data-upload=raccolta]').first()
  assert.equal(await page.locator('[data-upload=superficie] ' + disc + ', .upload-stage ' + disc).count(), 0)
  assert.equal(await grid.locator('.upload-preview[role=img]').count(), 2)
  const aurora = grid.locator('li').filter({ hasText: 'Aurora.png' })
  const alba = grid.locator('li').filter({ hasText: 'Alba.webp' })
  await verify(aurora, 'neutral', 40)
  await verify(alba, 'error', 40)
  const offset = () => aurora.evaluate(li => li.querySelector('strong').getBoundingClientRect().top - li.getBoundingClientRect().top)
  const start = await offset()
  for (const name of ['Avvia', 'Concludi trasferimento', 'Verifica']) {
    await activate(aurora.getByRole('button', { name: name + ' Aurora.png' }))
    assert.equal(await offset(), start)
  }
  assert.ok(await aurora.locator('.upload-preview[role=img]').isVisible())
  assert.equal(await aurora.locator(disc).count(), 0)
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const colorScheme of ['light', 'dark']) {
      const touch = width < 600
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, colorScheme })
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      for (const [slug, check] of Object.entries({
        toast: notifications, error: recovery, 'empty-state': favorites, 'file-upload': uploads,
      })) {
        await page.goto(base + '#componenti/' + slug)
        await page.locator('article.' + slug + '-guide').waitFor()
        await page.evaluate(() => document.fonts.ready)
        assert.equal(await page.locator('html').getAttribute('data-surface'), colorScheme)
        await check(page, el => touch ? el.tap() : el.press('Enter'))
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      }
      assert.deepEqual(errors, [])
      await page.close()
      console.log(width, colorScheme, 'Toast, recupero, preferiti, deposito e raccolta OK')
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
