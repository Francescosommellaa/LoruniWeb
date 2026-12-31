import { fieldGuide, setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4293, strictPort: true }, logLevel: 'error',
})

async function check(width, height, surface) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => { if (r.method() !== 'GET' || r.isNavigationRequest() && !r.url().endsWith('/')) errors.push(r.method()) })
  page.setDefaultTimeout(5000)
  await page.goto('http://127.0.0.1:4293/#componenti/checkbox')
  await setTheme(page, surface)
  const demo = fieldGuide(page, surface)
  const box = name => demo.getByRole('checkbox', { name, exact: true })
  const click = node => touch ? node.tap() : node.click()
  const form = demo.locator('form')
  const values = () => form.evaluate(el => [...new FormData(el)])
  const master = box('Tutte le guarnizioni')
  const mint = box('Menta')
  const orange = box('Arancia')
  const locked = box('Limone')
  const square = node => node.locator('..')
  const label = node => node.locator('xpath=ancestor::label')
  const finish = node => node.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished.catch(() => {}))).then(() => {}))
  await master.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await finish(demo)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  for (const [size, side, area] of [['compact', 16, 32], ['default', 20, 40], ['touch', 24, 48], ['large', 24, 56]]) {
    const node = demo.locator('.loruni-checkbox[data-size=' + size + '] input').first()
    assert.deepEqual(await node.evaluate(el => [el.offsetWidth, el.offsetHeight, getComputedStyle(el).borderRadius,
      el.labels[0].offsetHeight]), [side, side, '6px', touch ? Math.max(area, 48) : area])
  }
  const state = node => node.evaluate(el => [el.checked, el.indeterminate])
  const mark = async node => {
    await finish(square(node))
    return square(node).locator('svg').evaluateAll(nodes => nodes.map(el =>
      el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0 && getComputedStyle(el).stroke !== 'none'))
  }
  assert.deepEqual(await state(master), [false, true])
  assert.deepEqual(await mark(master), [false, true])
  assert.deepEqual(await values(), [['guarnizione', 'menta']])
  assert.ok(await locked.isDisabled() && await locked.isChecked())
  await click(demo.getByText('Tutte le guarnizioni', { exact: true }))
  assert.deepEqual(await state(master), [true, false])
  assert.deepEqual(await mark(master), [true, false])
  assert.deepEqual(await values(), [['guarnizione', 'menta'], ['guarnizione', 'arancia']])
  await click(orange)
  assert.deepEqual(await state(master), [false, true])
  await click(mint)
  assert.deepEqual(await state(master), [false, false])
  assert.deepEqual(await mark(master), [false, false])
  assert.ok(await locked.isChecked())
  const submit = demo.getByRole('button', { name: 'Verifica' })
  await click(submit)
  const group = demo.getByRole('group', { name: 'Guarnizioni' })
  assert.equal(await group.getAttribute('aria-invalid'), 'true')
  assert.ok(await form.getByText('Scegli almeno una guarnizione.', { exact: true }).isVisible())
  assert.equal(await group.locator('input[required], input[aria-invalid=true]').count(), 0)
  const required = form.locator('input[required]')
  assert.equal(await required.getAttribute('aria-invalid'), 'true')
  assert.ok(await required.evaluate(el => document.activeElement === el))
  assert.ok(await required.evaluate(el => el.validity.valueMissing && el.getAttribute('aria-describedby').split(' ')
    .every(id => document.getElementById(id)?.innerText)))
  await click(label(required))
  await click(submit)
  assert.equal(await group.getAttribute('aria-invalid'), 'true')
  assert.ok(await required.evaluate(el => el.validity.valid))
  await click(master)
  await click(submit)
  assert.equal(await group.getAttribute('aria-invalid'), null)
  assert.deepEqual(await values(), [['guarnizione', 'menta'], ['guarnizione', 'arancia'], ['conferma', 'si']])
  for (const option of [mint, orange]) {
    assert.ok(await option.isChecked() && await label(option).isVisible())
    assert.deepEqual(await mark(option), [true, false])
  }
  assert.equal(await form.locator('output').count(), 0)
  assert.ok(await submit.locator('.lucide-check').evaluate(el =>
    el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0))
  await click(demo.getByRole('button', { name: 'Ripristina' }))
  assert.equal(await submit.locator('.lucide-check').count(), 0)
  assert.deepEqual(await values(), [['guarnizione', 'menta']])
  assert.deepEqual(await state(master), [false, true])
  await click(master)
  await click(master)
  assert.deepEqual(await values(), [])
  assert.ok(await locked.isChecked())
  await click(demo.getByRole('button', { name: 'Ripristina' }))
  assert.deepEqual(await state(master), [false, true])
  const crushed = box('Ghiaccio tritato')
  assert.ok(await crushed.evaluate(el => el.checked && el.validity.customError && !el.checkValidity()))
  await click(crushed)
  assert.ok(await crushed.evaluate(el => !el.checked && el.checkValidity() && !el.hasAttribute('aria-invalid')))
  if (!touch) {
    await label(locked).hover()
    await page.mouse.down()
    assert.ok(await locked.evaluate(el => getComputedStyle(el.labels[0]).getPropertyValue('--gesture').trim() === 'disabled'
      && getComputedStyle(el.parentElement).scale === '1'))
    await page.mouse.up()
    assert.ok(await locked.isChecked() && !await locked.evaluate(el => el.matches(':focus')))
  }
  const compact = box('Compact')
  const normal = box('Default')
  await compact.focus()
  await page.keyboard.press('Tab')
  assert.ok(await normal.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineWidth === '2px'))
  assert.deepEqual(await normal.evaluate(el => {
    const style = getComputedStyle(el)
    const pulse = el.getAnimations().find(a => a.id === 'impulso-soft')
    return [style.outlineColor, style.outlineOffset, pulse?.effect.getTiming().duration ?? 0]
  }), [surface === 'scuro' ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)', '2px', width === 320 ? 0 : 220])
  await page.keyboard.press('Space')
  assert.ok(await normal.isChecked())
  await finish(square(normal))
  const scale = () => square(normal).evaluate(el => el.getBoundingClientRect().width / el.offsetWidth)
  if (!touch) {
    await page.mouse.move(0, 0)
    await finish(square(normal))
    const color = () => normal.evaluate(el => getComputedStyle(el).backgroundColor)
    const rest = await color()
    await label(normal).hover()
    await finish(square(normal))
    assert.notEqual(await color(), rest)
    await page.mouse.down()
    await finish(square(normal))
    assert.ok(Math.abs(await scale() - .91) < .005)
    await page.mouse.up()
    const samples = await square(normal).evaluate(el => {
      const bounce = el.getAnimations().find(a => a.effect.getTiming().duration === 340)
      bounce.pause()
      const text = el.nextElementSibling
      return bounce.effect.getKeyframes().map(frame => {
        bounce.currentTime = frame.computedOffset * 340
        const rect = text.getBoundingClientRect()
        return [Math.round(el.getBoundingClientRect().width / el.offsetWidth * 100), rect.left, rect.top]
      })
    })
    assert.deepEqual(samples.slice(-3).map(s => s[0]), [76, 111, 100])
    for (const [, x, y] of samples) assert.deepEqual([x, y], samples[0].slice(1))
    await normal.evaluate(el => { el.click(); el.click(); el.click() })
    assert.ok(await normal.isChecked())
    await page.emulateMedia({ reducedMotion: 'reduce' })
  }
  if (width !== 390) {
    await page.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
    await normal.press('Space')
    assert.equal(await scale(), 1)
    assert.equal(await square(normal).evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await square(normal).evaluate(el => el.getAnimations().length), 0)
  }
  await page.emulateMedia({ forcedColors: 'active' })
  assert.deepEqual(await mark(master), [false, true])
  assert.ok(await master.evaluate(el => {
    const ink = getComputedStyle(el.parentElement.querySelector('svg:last-child')).color
    return ink !== getComputedStyle(el).backgroundColor
  }))
  assert.deepEqual(errors, [])
  console.log('Checkbox', width, surface, 'OK')
  await page.close()
}

try {
  for (const [w, h] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(w, h, surface)
  }
} finally {
  await server.close()
  await browser.close()
}
