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
  const checkTheme = async expected => {
    const dark = expected === 'dark'
    const paper = [250, 250, 250]
    const ink = [29, 29, 33]
    const panels = await page.locator('.banner-face').all()
    assert.equal(panels.length, 3)
    for (const panel of panels) {
      assert.deepEqual(await paint(panel), dark ? { fill: ink, ink: paper } : { fill: paper, ink }, expected)
      const image = await panel.evaluate(el => getComputedStyle(el).backgroundImage)
      if (dark) assert.ok(image.includes('linear-gradient'))
      else assert.equal(image, 'none')
    }
    const disabled = page.locator('.banner-actions a[aria-disabled=true]')
    assertDisabledAction(await paint(disabled), 'ghost', expected)
  }
  await checkTheme(theme)
  assert.ok(await action.isVisible() && await close.isVisible())
  const icon = () => face.locator('.banner-icon').evaluate(el => el.outerHTML)
  const first = await icon()
  await activate(face.locator('.banner-title'))
  assert.equal(await icon(), first)
  assert.equal(page.url(), url)
  if (touch) {
    for (const button of [action, close]) assert.ok((await button.boundingBox()).height >= 48)
    await action.tap()
    assert.equal(await face.evaluate(el => getComputedStyle(el, '::before').opacity), '0')
  } else {
    await page.mouse.move(0, 0)
    await settle()
    const boxes = () => face.evaluate(el => [el, ...el.querySelectorAll('.banner-icon, .banner-title, .banner-description, button')]
      .map(node => node.getBoundingClientRect().toJSON()))
    const rest = await boxes()
    const light = () => face.evaluate(el => {
      const css = getComputedStyle(el, '::before')
      return [Number(css.opacity), css.backgroundImage, css.transitionTimingFunction]
    })
    assert.equal((await light())[0], 0)
    await face.hover({ position: { x: 25, y: 25 } })
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.banner-preview .banner-face'), '::before').opacity) > 0)
    assert.deepEqual(await boxes(), rest)
    await settle()
    const lit = await light()
    assert.equal(lit[2], 'ease-in-out')
    await face.hover({ position: { x: 180, y: 55 } })
    assert.notEqual((await light())[1], lit[1])
    assert.deepEqual(await boxes(), rest)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal((await light())[0], 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await settle()
    assert.equal((await light())[0], 0, 'Nessun replay al ripristino')
    await face.hover({ position: { x: 200, y: 50 } })
    await settle()
    assert.equal((await light())[0], lit[0])
    await page.mouse.move(0, 0)
    await settle()
    assert.equal((await light())[0], 0)
    assert.deepEqual(await boxes(), rest)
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
  else assert.ok(Math.max(...backdrop) < 100)
  assertDisabledAction({ ink, fill: backdrop }, 'ghost', theme)
  assert.ok(ratio(available.ink, backdrop) >= 4.5, JSON.stringify({ available, backdrop }))
  assert.ok(ratio(ink, available.ink) >= 3)
  await choose('Azione', 'Button')
  assert.ok(await action.isDisabled())
  assertDisabledAction(await paint(action), 'secondary', theme)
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
