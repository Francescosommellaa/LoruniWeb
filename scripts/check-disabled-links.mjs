import { navigationReference } from './navigation-reference.mjs'
import { linkReference } from './link-reference.mjs'
import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { distinguish, paint, ratio } from './disabled-contrast.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4329, strictPort: true }, logLevel: 'error',
})

function shape(a) {
  const box = a.getBoundingClientRect()
  return [a.innerText, a.dataset.size, a.dataset.variant, a.dataset.full, a.dataset.inline,
    Math.round(box.width), Math.round(box.height), a.getClientRects().length,
    [...a.querySelectorAll('svg')].map(svg => [svg.outerHTML, svg.checkVisibility()]),
    [...a.querySelectorAll('.scia')].map(s => s.hasAttribute('data-underlined'))]
}

function appearance(a) {
  const style = getComputedStyle(a)
  return [style.color, style.background, style.border, style.outline, style.boxShadow,
    a.matches(':focus'), a.getAnimations({ subtree: true }).length,
    [...a.querySelectorAll('.scia, svg, .button-glyph')].map(el => {
      const css = getComputedStyle(el)
      return [css.transform, css.translate, css.getPropertyValue('--scia-progress'), getComputedStyle(el, '::after').height]
    })]
}

async function exercise(page, off, touch) {
  await off.evaluate(a => a.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const point = await off.evaluate(a => {
    const rect = a.getClientRects()[0]
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    if (document.elementFromPoint(x, y)?.closest('a') !== a) throw Error('Bersaglio coperto ' + a.innerText)
    return { x, y }
  })
  const before = await off.evaluate(appearance)
  assert.deepEqual(before.slice(4, 7), ['none', false, 0])
  if (touch) await page.touchscreen.tap(point.x, point.y)
  else {
    await page.mouse.move(point.x, point.y)
    await page.waitForTimeout(70)
    assert.deepEqual(await off.evaluate(appearance), before)
    await page.mouse.down()
    const cursor = await off.evaluate(a => {
      const css = getComputedStyle([...a.querySelectorAll(':hover')].at(-1) || a)
      return [css.getPropertyValue('--gesture').trim(), css.cursor]
    })
    assert.equal(cursor[0], 'disabled')
    assert.match(cursor[1], /cursor-disabled-.*12 12, not-allowed/)
    assert.deepEqual(await off.evaluate(appearance), before)
    await page.mouse.up()
    await off.evaluate(a => {
      a.addEventListener('mousedown', e => queueMicrotask(() => { a.dataset.middle = String(e.defaultPrevented) }), { once: true })
    })
    await page.mouse.click(point.x, point.y, { button: 'middle' })
    assert.equal(await off.getAttribute('data-middle'), 'true')
    await page.mouse.move(1, 1)
  }
  await off.evaluate(a => { a.focus(); a.click() })
  assert.deepEqual(await off.evaluate(appearance), before)
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
    const errors = []
    page.setDefaultTimeout(5000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('popup', () => errors.push('Nuova scheda'))
    page.on('download', () => errors.push('Download'))
    for (const [slug, n] of [['link', 5], ['navigation-link', 10]]) {
      let url = 'http://127.0.0.1:4329/#componenti/' + slug
      await page.goto(url)
      if (slug === 'link') {
        const links = page.locator('.link-disabled a')
        await links.first().waitFor()
        const variants = page.locator('.link-variants a')
        assert.equal(await links.count(), 2)
        assert.equal(await variants.count(), 2)
        for (const theme of ['light', 'dark']) {
          await setTheme(page, theme)
          for (const [i, off] of (await links.all()).entries()) {
            assert.deepEqual(await off.evaluate(shape), await variants.nth(i).evaluate(shape))
            assert.ok(await off.isDisabled())
            assert.deepEqual((await paint(off)).ink, theme === 'light' ? [189, 189, 190] : [69, 69, 72])
            await exercise(page, off, touch)
            assert.equal(page.url(), url)
          }
        }
        await setTheme(page, 'light')
        url = await linkReference(page)
      } else {
        const links = page.locator('.navigation-disabled a')
        await links.first().waitFor()
        const variants = page.locator('.navigation-surfaces a')
        assert.equal(await links.count(), 3)
        assert.equal(await variants.count(), 3)
        for (const theme of ['light', 'dark']) {
          await setTheme(page, theme)
          for (const [i, off] of (await links.all()).entries()) {
            const on = variants.nth(i)
            assert.deepEqual(await off.evaluate(shape), await on.evaluate(shape))
            assert.ok(await off.isDisabled())
            await distinguish(off, on, await on.getAttribute('data-variant'))
            await exercise(page, off, touch)
            assert.equal(page.url(), url)
          }
        }
        await setTheme(page, 'light')
        url = await navigationReference(page)
        const strokes = page.locator('.disabled-pair .scia')
        assert.equal(await strokes.count(), 4)
        assert.ok(await strokes.evaluateAll(nodes => nodes.every(s => s.textContent ===
          (s.hasAttribute('data-underlined') ? 'Scegli il tuo gusto' : 'Scorri'))))
      }
      await page.locator(slug === 'link' ? '.link-states' : '.navigation-states').waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      for (const theme of ['light', 'dark']) {
        await setTheme(page, theme)
        const pair = page.locator('.disabled-pair[data-surface=' + theme + ']')
        const available = pair.locator('[data-example=available] a[href]')
        const disabled = pair.locator('[data-example=disabled] a')
        assert.equal(await available.count(), n)
        assert.equal(await disabled.count(), n)
        assert.equal(await pair.getByRole('link', { disabled: true, name: /\S/ }).count(), n)
        await available.last().focus()
        await page.keyboard.press('Tab')
        assert.equal(await pair.locator('[data-example=disabled] :focus').count(), 0)
        const legibility = [], inks = [], fills = []
        for (let i = 0; i < n; i++) {
          const on = available.nth(i), off = disabled.nth(i)
          assert.deepEqual(await off.evaluate(shape), await on.evaluate(shape))
          assert.ok(await off.evaluate(a =>
            a.matches('[role=link][aria-disabled=true]:not([disabled],[href],[target],[rel],[tabindex],[aria-current],[data-sample])') &&
            !a.querySelector('canvas') && getComputedStyle(a).opacity === '1' &&
            [...a.querySelectorAll('.scia')].every(s => getComputedStyle(s, '::before').content === 'none')))
          const variant = await off.getAttribute('data-variant') || 'ghost'
          const other = await paint(on)
          const colors = slug === 'link' ? await paint(off) : await distinguish(off, on, variant)
          if (slug === 'link') {
            assert.ok(await off.isDisabled())
            assert.deepEqual(colors.ink, theme === 'light' ? [189, 189, 190] : [69, 69, 72])
            assert.deepEqual(colors.fill, other.fill)
            assert.ok(ratio(other.ink, colors.ink) >= 3)
            assert.ok(ratio(other.ink, other.fill) >= 4.5)
            assert.deepEqual(await off.evaluate(a => {
              const css = getComputedStyle(a)
              return [css.backgroundColor, css.borderTopColor]
            }), ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'])
          }
          legibility.push(ratio(colors.ink, colors.fill))
          if (variant === 'ghost') inks.push(ratio(colors.ink, other.ink))
          else fills.push(ratio(colors.fill, other.fill))
          for (const icon of await off.locator('svg').all()) assert.deepEqual((await paint(icon)).ink, colors.ink)
          await exercise(page, off, touch)
          assert.equal(page.url(), url)
        }
        console.log(width, slug, theme, 'minimi testo, inchiostri, fondi',
          ...[legibility, inks, fills].map(list => list.length ? Math.min(...list).toFixed(2) : '—'))
      }
      await setTheme(page, 'light')
      if (slug === 'link') {
        const toggle = page.getByLabel('Disabilita i tre link')
        const samples = page.locator('.link-preview a')
        const original = await samples.evaluateAll(nodes => nodes.map(a => [a.href, a.target, a.ariaLabel]))
        const accents = await Promise.all((await samples.all()).map(paint))
        await samples.first().focus()
        // Toggle during focus without transferring focus to the checkbox.
        await toggle.evaluate(input => input.click())
        assert.equal(await page.locator('.link-preview [aria-disabled=true]:not([href],[target],:focus)').count(), 3)
        const neutral = await paint(page.locator('.disabled-pair[data-surface=light] [data-example=disabled] a').first())
        // Only disabled content links use the strongly attenuated neutrals.
        assert.equal(accents.length, 3)
        for (const [i, accent] of accents.entries()) {
          const inactive = await paint(samples.nth(i))
          assert.deepEqual(accent, { ink: [29, 29, 33], fill: [250, 250, 250] })
          assert.deepEqual(inactive, { ink: [189, 189, 190], fill: [250, 250, 250] })
          assert.deepEqual(inactive.ink, neutral.ink)
          assert.ok(ratio(accent.ink, accent.fill) >= 4.5)
          assert.ok(ratio(accent.ink, inactive.ink) >= 3)
        }
        console.log(width, 'Link su chiaro', ratio(accents[0].ink, neutral.ink).toFixed(2))
        await toggle.uncheck()
        assert.deepEqual(await samples.evaluateAll(nodes => nodes.map(a => [a.href, a.target, a.ariaLabel])), original)
      }
      await page.emulateMedia({ forcedColors: 'active' })
      assert.ok(await page.locator('.disabled-pair [aria-disabled=true]').evaluateAll(nodes => {
        const probe = document.createElement('span')
        probe.style.color = 'GrayText'
        document.body.append(probe)
        const gray = getComputedStyle(probe).color
        probe.remove()
        return nodes.length > 0 && nodes.every(a => getComputedStyle(a).color === gray)
      }))
      await page.emulateMedia({ forcedColors: 'none' })
      assert.deepEqual(errors, [])
    }
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
