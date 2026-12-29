import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4527, strictPort: true }, logLevel: 'error' })
const base = 'http://127.0.0.1:4527/#componenti/'

async function motion(page, button) {
  const frames = await button.evaluate(async el => {
    const svg = el.querySelector('svg')
    const lid = svg.querySelector('.eye-upper')
    const iris = svg.querySelector('circle')
    const lashes = svg.querySelector('.eye-lashes')
    const read = () => [getComputedStyle(lid).transform, getComputedStyle(iris).opacity, getComputedStyle(lashes).opacity]
    await Promise.all(svg.getAnimations({ subtree: true }).map(a => a.finished))
    const start = read()
    el.click()
    await Promise.resolve()
    const transitions = svg.getAnimations({ subtree: true })
    for (const a of transitions) {
      a.pause()
      a.currentTime = 105
    }
    const middle = read()
    el.click()
    await Promise.resolve()
    return { start, middle, reversed: read(), same: svg.isConnected && lid.isConnected && iris.isConnected,
      durations: transitions.map(a => a.effect.getTiming().duration) }
  })
  assert.ok(frames.same && frames.durations.includes(210))
  assert.notEqual(frames.start[0], frames.middle[0])
  assert.ok(Number(frames.middle[1]) > 0 && Number(frames.middle[1]) < 1)
  assert.deepEqual(frames.middle, frames.reversed)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = () => button.evaluate(el => {
    const svg = el.querySelector('svg')
    return [svg.getAnimations({ subtree: true }).length, getComputedStyle(svg.querySelector('circle')).opacity,
      getComputedStyle(svg.querySelector('.eye-lashes')).opacity]
  })
  assert.deepEqual(await state(), [0, '1', '0'])
  await button.press('Enter')
  assert.deepEqual(await state(), [0, '0', '1'])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.deepEqual(await state(), [0, '0', '1'])
  await button.press('Space')
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const activate = el => touch ? el.tap() : el.click()
  await page.goto(base + 'text-input')
  await page.locator('article h1').waitFor()
  page.on('request', r => {
    if (['document', 'xhr', 'fetch', 'ping'].includes(r.resourceType())) errors.push(r.resourceType())
  })
  for (const route of ['text-input', 'action-button/password']) {
    const embedded = route === 'text-input'
    if (!embedded) await page.goto(base + route)
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme)
      const box = embedded
        ? page.locator('section[aria-labelledby="componenti/input/password"] .example-row[data-surface=' + theme + ']')
        : page.locator('section[aria-labelledby="componenti/action-button/password"] .action-demo')
      const field = box.getByLabel(embedded ? 'Password' : 'Password di esempio', { exact: true })
      await field.waitFor()
      if (embedded) await field.fill('Campione')
      else {
        assert.equal(await box.locator('button').count(), 1)
        assert.ok(await field.evaluate(el => el.readOnly && el.value.length > 0 && !el.name && !el.form))
      }
      assert.equal(await field.getAttribute('type'), 'password')
      const original = await field.elementHandle()
      await field.focus()
      await field.evaluate(el => el.setSelectionRange(2, 5))
      const button = box.locator('button[aria-controls="' + await field.getAttribute('id') + '"]')
      const show = box.getByRole('button', { name: 'Mostra password', exact: true })
      const svg = await show.locator('svg').elementHandle()
      await activate(show)
      assert.ok(await svg.evaluate(el => el.isConnected), 'L’occhio originale resta montato')
      assert.ok(await original.evaluate(el => el.isConnected && el.type === 'text' && el.selectionStart === 2 && el.selectionEnd === 5))
      assert.equal(await button.getAttribute('aria-label'), 'Nascondi password')
      assert.ok(await button.evaluate(el => el.matches('.action-button.action-password') &&
        el.querySelector('svg').checkVisibility({ opacityProperty: true }) && el.querySelector('svg').getBoundingClientRect().width > 0))
      if (embedded && !touch) assert.ok(await original.evaluate(el => document.activeElement === el))
      await button.press('Enter')
      assert.equal(await field.getAttribute('type'), 'password')
      assert.ok(await button.evaluate(el => el === document.activeElement))
      await motion(page, button)
      assert.equal(await field.getAttribute('type'), 'password')
      if (embedded) {
        await button.press('Space')
        await activate(box.getByRole('button', { name: 'Cancella Password', exact: true }))
        assert.ok(await original.evaluate(el => el.type === 'password' && !el.value && el === document.activeElement))
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'Occhio in Input e Action Button, temi, selezione, focus, inversione e movimento ridotto OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
