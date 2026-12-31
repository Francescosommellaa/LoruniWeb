import { simulate } from './demo-actions.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { assertDisabledAction, paint, ratio } from './disabled-contrast.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4397, strictPort: true }, logLevel: 'error',
})
const url = 'http://127.0.0.1:4397/#componenti/banner'

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, colorScheme: theme })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.goto(url)
  await page.waitForSelector('article h1')
  assert.equal(await page.locator('article h1').innerText(), 'Banner')
  await page.evaluate(() => document.fonts.ready)
  const preview = page.locator('.banner-preview')
  const banner = preview.locator('.loruni-banner')
  const face = banner.locator('.banner-face')
  const close = banner.getByRole('button', { name: 'Chiudi banner' })
  const action = banner.getByRole('button', { name: 'Cambia icona' })
  const toggle = page.locator('.banner-visibility')
  const activate = el => touch ? el.tap() : el.click()
  const settle = () => banner.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
  const checkFit = async () => assert.ok(await page.evaluate(() => {
    function buttonFits(button) {
      const box = button.getBoundingClientRect()
      const panel = button.closest('.banner-face').getBoundingClientRect()
      const within = (inner, outer) => inner.left >= outer.left && inner.right <= outer.right &&
        inner.top >= outer.top && inner.bottom <= outer.bottom
      const wave = button.querySelector('.button-wave')
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (wave && (reduced ? wave.getClientRects().length !== 0 :
        !within(wave.getBoundingClientRect(), box) || wave.scrollWidth > wave.clientWidth)) return false
      return within(box, panel) && [...button.querySelectorAll('.button-content, .button-label, svg')]
        .every(child => within(child.getBoundingClientRect(), box) && child.scrollWidth <= child.clientWidth)
    }
    return document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('.banner-face, .banner-face *:is(button, a, .banner-copy)')].every(el =>
      (el.matches('button') ? buttonFits(el) : el.scrollWidth <= el.clientWidth) && el.checkVisibility({ opacityProperty: true }) &&
      el.getBoundingClientRect().right <= innerWidth && el.getBoundingClientRect().left >= 0)
  }))
  await page.evaluate(() => Promise.all(document.querySelector('article').getAnimations().map(a => a.finished)))
  await settle()
  await checkFit()
  assert.equal(await page.locator('.loruni-banner :is(a,button) :is(a,button)').count(), 0)
  const flat = async panel => {
    const layers = await panel.evaluate(el => [null, '::before', '::after'].map(pseudo => {
      const style = getComputedStyle(el, pseudo)
      return [style.backgroundImage, pseudo ? style.content : null]
    }))
    assert.deepEqual(layers, [['none', null], ['none', 'none'], ['none', 'none']])
  }
  const blocked = page.locator('.disabled-pair .banner-face')
  const checkTheme = async expected => {
    const dark = expected === 'dark'
    const paper = [250, 250, 250]
    const ink = [29, 29, 33]
    const on = dark ? { fill: ink, ink: paper } : { fill: paper, ink }
    const off = dark ? { fill: [37, 37, 41], ink: [69, 69, 72] }
      : { fill: [246, 246, 246], ink: [189, 189, 190] }
    assert.equal(await page.locator('.banner-face').count(), 3)
    assert.deepEqual(await paint(face), on)
    await flat(face)
    assert.equal(await blocked.count(), 2)
    for (const panel of await blocked.all()) {
      await flat(panel)
      assert.deepEqual(await paint(panel), off)
      assert.equal(await panel.locator('button:enabled, a[href]').count(), 0)
      for (const part of await panel.locator('.banner-title, .banner-description, .banner-icon svg, button, a').all()) {
        assert.deepEqual((await paint(part)).ink, off.ink)
      }
      const control = panel.locator('button,a')
      assert.ok(await control.isDisabled())
      assert.deepEqual(await paint(control), off)
    }
    assert.ok(ratio(on.ink, off.ink) >= 3)
    assert.ok(ratio(on.ink, on.fill) >= 4.5)
    const disabled = page.locator('.banner-actions a[aria-disabled=true]')
    assertDisabledAction(await paint(disabled), 'ghost', expected)
  }
  await checkTheme(theme)
  assert.ok(await action.isVisible() && await close.isVisible())
  assert.equal(await action.getAttribute('data-variant'), 'outline')
  const active = await paint(action)
  assert.ok(ratio(active.ink, active.fill) >= 4.5)
  const inactive = await paint(blocked.locator('button'))
  assert.ok(ratio(active.ink, inactive.ink) >= 3)
  const checkCursor = async (target, gesture) => {
    await target.hover()
    await page.waitForTimeout(210)
    const pointer = await target.evaluate(el => {
      const hit = [...document.querySelectorAll(':hover')].at(-1)
      return el.contains(hit) ? getComputedStyle(hit).cursor : ''
    })
    assert.ok(pointer.includes('/cursor-' + gesture + '-') && pointer.includes('12 12,'), pointer)
  }
  assert.equal(await page.locator('.banner-guide [data-cursor]').count(), touch ? 0 : 2)
  assert.equal(await page.locator('.banner-guide [data-cursor] .loruni-collapse').count(), 0)
  const icon = () => face.locator('.banner-icon').evaluate(el => el.outerHTML)
  const first = await icon()
  await activate(face.locator('.banner-title'))
  assert.equal(await icon(), first)
  assert.equal(page.url(), url)
  if (touch) {
    for (const button of [action, close]) assert.ok((await button.boundingBox()).height >= 48)
    await action.tap()
    await flat(face)
  } else {
    await page.mouse.move(0, 0)
    await settle()
    const boxes = () => face.evaluate(el => [el, ...el.querySelectorAll('.banner-icon, .banner-title, .banner-description, button')]
      .map(node => node.getBoundingClientRect().toJSON()))
    const rest = await boxes()
    const normal = await face.screenshot()
    const stable = async () => {
      await flat(face)
      assert.deepEqual(await boxes(), rest)
      assert.ok(normal.equals(await face.screenshot()), 'Il passaggio altera il banner')
    }
    for (const position of [{ x: 25, y: 25 }, { x: 180, y: 55 }]) {
      await face.hover({ position })
      await stable()
      await settle()
      await stable()
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await stable()
    assert.equal(await page.locator('.banner-guide [data-cursor]').count(), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await settle()
    await stable()
    await face.hover({ position: { x: 200, y: 50 } })
    await settle()
    await stable()
    await page.mouse.move(0, 0)
    await settle()
    await stable()
    await checkCursor(face.locator('.banner-title'), 'rest')
    await checkCursor(action, 'hover')
    await checkCursor(close, 'hover')
    for (const panel of await blocked.all()) {
      await panel.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const before = await panel.screenshot()
      await checkCursor(panel.locator('button,a'), 'disabled')
      await page.mouse.down()
      await flat(panel)
      assert.ok(before.equals(await panel.screenshot()), 'Risposta del banner disabilitato')
      await page.mouse.up()
    }
    await close.focus()
    await page.keyboard.press('Shift+Tab')
    assert.ok(await action.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
    await page.keyboard.press('Enter')
  }
  assert.notEqual(await icon(), first)
  const full = (await banner.boundingBox()).height
  if (touch) await close.tap()
  else {
    await page.keyboard.press('Tab')
    assert.ok(await close.evaluate(el => el.matches(':focus-visible')))
    await page.keyboard.press('Space')
  }
  await banner.waitFor({ state: 'detached' })
  assert.equal((await preview.boundingBox()).height, 0)
  assert.match(await page.locator('article output').innerText(), /onDismiss.*1/)
  if (!touch) assert.ok(await toggle.evaluate(el => el === document.activeElement))
  // Freeze real transitions halfway through both directions, including a reversal.
  const half = () => toggle.evaluate(async button => {
    button.click()
    await new Promise(resolve => requestAnimationFrame(resolve))
    const el = document.querySelector('.banner-preview .loruni-banner')
    const transitions = el.getAnimations()
    for (const a of transitions) {
      a.pause()
      a.currentTime = a.effect.getComputedTiming().duration / 2
    }
    return [Number(getComputedStyle(el).opacity), el.getBoundingClientRect().height, el.inert]
  })
  for (const exiting of [false, true, false]) {
    const [opacity, h, inert] = await half()
    assert.equal(inert, exiting)
    assert.ok(opacity > 0 && opacity < 1 && h > 0 && h < full, JSON.stringify({ opacity, h, full }))
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await settle()
  assert.equal(await banner.evaluate(el => getComputedStyle(el).opacity), '1')
  await activate(toggle)
  assert.equal(await banner.count(), 0)
  await activate(toggle)
  assert.equal(await banner.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  assert.match(await page.locator('article output').innerText(), /onDismiss.*1/)
  const choose = async (label, name) => {
    await activate(page.getByRole('combobox', { name: label }))
    await activate(page.getByRole('option', { name, exact: true }))
  }
  await page.getByLabel('Titolo', { exact: true }).fill('X'.repeat(80))
  await page.getByLabel('Descrizione', { exact: true }).fill('')
  for (const next of [theme === 'light' ? 'dark' : 'light', theme]) {
    const name = next === 'light' ? 'Chiaro' : 'Scuro'
    await page.locator('header').getByRole('radio', { name, exact: true }).press('Space')
    await page.waitForFunction(t => document.documentElement.dataset.surface === t, next)
    await checkTheme(next)
    assert.equal(await face.locator('.banner-title').innerText(), 'X'.repeat(80))
    assert.equal(await face.locator('.banner-description').count(), 0)
    assert.match(await page.locator('article output').innerText(), /onDismiss.*1/)
  }
  for (const size of ['Small', 'Large', 'Medium']) {
    await choose('Dimensione', size)
    assert.equal(await face.getAttribute('data-size'), size.toLowerCase())
    await checkFit()
  }
  await choose('Azione', 'Nessuna')
  for (const name of ['Icona', 'Chiusura']) await activate(page.getByText(name, { exact: true }).first())
  assert.equal(await face.locator('button, a, svg, .banner-description').count(), 0)
  assert.equal(await face.innerText(), 'X'.repeat(80))
  await choose('Azione', 'NavigationLink')
  const link = face.getByRole('link')
  const available = await paint(link)
  await activate(page.getByText('Disabled', { exact: true }).first())
  assert.ok(await link.evaluate(a => a.matches('.navigation-link') && a.querySelector('.scia[data-underlined]')))
  assert.ok(await link.isDisabled())
  assert.equal(await link.getAttribute('href'), null)
  await link.evaluate(el => el.click())
  assert.equal(page.url(), url)
  const ink = await link.evaluate(el => {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.fillStyle = getComputedStyle(el).color
    ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
  })
  const png = await face.screenshot()
  const backdrop = await link.evaluate(async (el, data) => {
    const img = await createImageBitmap(new Blob([Uint8Array.fromBase64(data)], { type: 'image/png' }))
    const ctx = document.createElement('canvas').getContext('2d')
    const r = el.getBoundingClientRect()
    const f = el.closest('.banner-face').getBoundingClientRect()
    ctx.drawImage(img, r.x - f.x - 2, r.y - f.y + r.height / 2, 1, 1, 0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }, png.toString('base64'))
  if (theme === 'light') assert.deepEqual(backdrop, [250, 250, 250])
  else assert.deepEqual(backdrop, [29, 29, 33])
  assertDisabledAction({ ink, fill: backdrop }, 'ghost', theme)
  assert.ok(ratio(available.ink, backdrop) >= 4.5, JSON.stringify({ available, backdrop }))
  assert.ok(ratio(ink, available.ink) >= 3)
  await choose('Azione', 'Button')
  assert.ok(await action.isDisabled())
  assert.equal(await action.getAttribute('data-variant'), 'outline')
  const partial = await paint(action)
  assertDisabledAction(partial, 'outline', theme)
  assert.deepEqual(partial.fill, active.fill)
  assert.ok(ratio(partial.ink, active.ink) >= 3)
  assert.ok(await action.evaluate(el => {
    const style = getComputedStyle(el)
    return style.borderTopColor === style.color && style.backgroundColor === 'rgba(0, 0, 0, 0)'
  }))
  await choose('Azione', 'NavigationLink')
  await activate(page.getByText('Disabled', { exact: true }).first())
  assert.equal(await link.getAttribute('href'), '#programma')
  await simulate(link, activate)
  assert.deepEqual(errors, [])
  console.log(width, 'px ·', theme, '· Banner OK · contrasto NavigationLink Disabled', ratio(ink, backdrop).toFixed(2))
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server.close()
}
