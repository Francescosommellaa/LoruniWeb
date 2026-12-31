import { navigationReference } from './navigation-reference.mjs'
import { freshExample, setTheme } from './studio-theme.mjs'
// After pnpm studio:deploy. Keep the same frames and viewports for both revisions.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4391, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []
const url = 'http://127.0.0.1:4391/#componenti'
const surfaces = ['light', 'dark']

function luminance(rgb) {
  const [r, g, b] = rgb.map(n => n / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
  return .2126 * r + .7152 * g + .0722 * b
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.on('pageerror', e => failures.push(e.message))
  page.on('console', m => { if (m.type() === 'error') failures.push(m.text()) })
  const visit = async route => {
    await page.mouse.move(1, 1)
    await page.goto(url + (route ? '/' + route : ''))
    await page.waitForSelector('article h1')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
  }
  const expect = (ok, message) => { if (!ok) failures.push(width + ' ' + message) }
  const activate = el => touch ? el.tap() : el.click()
  const demo = surface => page.locator('html[data-surface=' + surface + '] article.component-documentation')

  await visit('')
  const entries = page.locator('article a[href^="#componenti/"]')
  const routes = await entries.evaluateAll(nodes => nodes.map(a => a.hash.split('/').pop()))
  assert.equal(new Set(routes).size, 50)
  assert.ok(routes.includes('icon-circle'))
  assert.ok(routes.includes('label'))
  assert.ok(routes.includes('empty-state'))
  assert.ok(routes.includes('error'))
  assert.ok(routes.includes('badge'))
  assert.ok(routes.includes('choicebox'))
  assert.ok(routes.includes('avatar'))
  assert.ok(routes.includes('video'))
  assert.ok(routes.includes('filtri'))
  assert.ok(routes.includes('mostra-altro'))
  assert.ok(routes.includes('status-dot'))
  assert.ok(routes.includes('tooltip'))
  assert.ok(routes.includes('toast'))
  assert.ok(routes.includes('split-button'))
  assert.ok(routes.includes('shaker'))
  assert.ok(routes.includes('skeleton'))
  assert.ok(routes.includes('modal'))
  assert.ok(routes.includes('foglio'))
  assert.ok(routes.includes('destructive-action-modal'))
  assert.ok(routes.includes('destructive-confirmation-input'))
  assert.ok(routes.includes('separatore'))
  assert.ok(routes.includes('griglia'))
  assert.ok(routes.includes('scroller'))
  assert.ok(routes.includes('misura'))
  assert.ok(routes.includes('progress-bar'))
  assert.ok(routes.includes('feedback'))
  assert.ok(routes.includes('fieldset'))
  if (!touch) {
    const arrow = entries.first().locator('svg')
    await entries.first().hover()
    expect(await arrow.evaluate(el => getComputedStyle(el).transition === 'transform 0.21s ease-in-out'),
      'durata freccia indice')
  }
  for (const route of routes) {
    await visit(route)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route + ' overflow')
    const mismatches = await page.locator('article .text-input-start svg, article .select-trigger[role=combobox] > svg')
      .evaluateAll(icons => icons.flatMap(icon => {
        const field = icon.closest('.text-input, .select-trigger')
        const box = field.getBoundingClientRect()
        const rect = icon.getBoundingClientRect()
        const leading = !!icon.closest('.text-input-start')
        const inset = leading ? rect.x - box.x : box.right - rect.right
        const target = leading ? 13 : (box.height - rect.width) / 2
        return Math.abs(inset - target) < .1 && rect.width && icon.checkVisibility({ opacityProperty: true })
          ? [] : [inset + '/' + target]
      }))
    expect(!mismatches.length, route + ' icone misurate/attese ' + [...new Set(mismatches)].join(', '))

    if (route === 'action-button') assert.equal(await page.locator('.brace-frame .back-to-top').count(), 1)
    if (route === 'navigation-link' && !touch) await navigationReference(page)
    for (const surface of surfaces) {
      if (route === 'checkbox' && surface === 'dark') await freshExample(page)
      await setTheme(page, surface)
      const area = demo(surface)
      if (route === 'checkbox') {
        const form = area.locator('form')
        const submit = form.locator('button[type=submit]')
        const top = () => submit.evaluate(el => el.getBoundingClientRect().top + scrollY)
        await activate(form.locator('input[value=menta]'))
        const start = await top()
        await activate(submit)
        assert.ok(await form.locator('[role=alert]').isVisible())
        assert.ok(await form.locator('.field-status').filter({ hasText: 'Conferma le guarnizioni' }).isVisible())
        const invalid = await top()
        await activate(form.locator('input[required]'))
        await activate(form.locator('input[value=menta]'))
        const end = await top()
        expect(Math.max(start, invalid, end) - Math.min(start, invalid, end) < 1,
          'Checkbox ' + surface + ' posizione Verifica ' + [start, invalid, end])
      }
      if (route === 'multiselect') {
        const field = area.getByRole('combobox', { name: 'Cocktail', exact: true })
        await activate(field)
        const menu = area.locator('.multiselect-menu:popover-open')
        const frame = await menu.evaluate(el => {
          for (const a of el.getAnimations({ subtree: true })) {
            a.pause()
            a.currentTime = 100
          }
          return ['.multiselect-tools', '[role=option]'].map(sel => Number(getComputedStyle(el.querySelector(sel)).opacity))
        })
        expect(frame[1] > 0 && frame[1] < 1 && Math.abs(frame[0] - frame[1]) < .001,
          'MultiSelect ' + surface + ' opacità a 100 ms ' + frame)
        await page.keyboard.press('Escape')
        await page.emulateMedia({ reducedMotion: 'reduce' })
        expect(!await menu.count(), 'MultiSelect ancora aperto')
        await page.emulateMedia({ reducedMotion: 'no-preference' })
      }
      if (touch) continue
      if (route === 'button' && surface === 'dark') {
        for (const variant of ['ghost', 'outline']) {
          const key = page.locator('.button-variants[data-surface=dark] [data-example=available] [data-variant=' + variant + ']')
          const ink = () => key.evaluate(el => getComputedStyle(el).color)
          const rest = await ink()
          await key.hover()
          await page.waitForTimeout(700)
          const hover = await ink()
          await page.mouse.down()
          await page.waitForTimeout(400)
          const held = await ink()
          const fills = await key.evaluate(el => ['--hover', '--pressed'].map(v => getComputedStyle(el).getPropertyValue(v).trim()))
          expect(held === rest && hover === rest && fills.every(color => {
            const channels = color.slice(1, 7).match(/../g).map(c => parseInt(c, 16))
            return (luminance(rest.match(/\d+/g)) + .05) / (luminance(channels) + .05) >= 4.5
          }), variant + ' scuro durante Onda ' + [rest, hover, held, ...fills])
          await page.mouse.up()
          await page.mouse.move(1, 1)
        }
      }
      if (route === 'navigation-link') {
        const plain = page.locator('.disabled-pair[data-surface=' + surface + '] [data-example=available] a.control-surface:not([data-variant])')
        assert.equal(await plain.count(), 2)
        for (const link of await plain.all()) {
          const contrast = async state => {
            const [ink, fill] = await link.evaluate(el => [
              getComputedStyle(el.querySelector('svg') || el).color, getComputedStyle(el).backgroundColor,
            ])
            const [low, high] = [ink, fill].map(value => luminance(value.match(/\d+/g))).sort((a, b) => a - b)
            expect(fill.startsWith('rgb(') && (high + .05) / (low + .05) >= 4.5,
              'NavigationLink ' + surface + ' ' + state + ' ' + ink + ' su ' + fill)
          }
          await link.hover()
          await contrast('hover')
          await page.mouse.down()
          await contrast('pressione')
          await page.mouse.move(1, 1)
          await page.mouse.up()
        }
      }
      const target = {
        checkbox: '.checkbox-square input', 'radio-button': '.radio-circle input',
        slider: '.slider-axis input', 'range-slider': '.range-hit',
      }[route]
      if (!target && route !== 'action-button') continue
      const control = target ? area.locator(target).first()
        : page.locator('.brace-frame[data-surface=' + surface + '] .back-to-top')
      await control.hover()
      const inspect = el => (el.closest('.slider-axis') || el).getAnimations({ subtree: true }).length
      const before = await control.evaluate(el => {
        const transitions = (el.closest('.slider-axis') || el).getAnimations({ subtree: true })
          .filter(a => a instanceof CSSTransition)
        for (const a of transitions) {
          a.pause()
          a.currentTime = Number(a.effect.getTiming().duration) / 2
        }
        return transitions.map(a => a.transitionProperty)
      })
      expect(before.includes(target ? 'background-color' : 'width'), route + ' ' + surface + ' transizione iniziale ' + before)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const pending = await control.evaluate(el => (el.closest('.slider-axis') || el)
        .getAnimations({ subtree: true }).map(a => a.transitionProperty || a.animationName))
      expect(!pending.length, route + ' ' + surface + ' transizioni residue ' + pending)
      if (!target) expect(await control.evaluate(el => getComputedStyle(el, '::after').width === '48px'), 'cerchio incompleto ' + surface)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      expect(!await control.evaluate(inspect), route + ' ' + surface + ' replay')
      await page.mouse.move(1, 1)
    }
  }
  await page.close()
  console.log(width, routes.length, 'schede', failures.length, 'anomalie cumulative')
}

try {
  for (const size of [[1440, 940], [390, 844], [320, 740]]) await check(...size)
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server.close()
}
