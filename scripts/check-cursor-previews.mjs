import { simulate } from './demo-actions.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4199/') + '#componenti/cursor'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
  await page.goto(url)
  const stage = page.locator('.smoke-stage')
  const next = stage.getByRole('button', { name: 'Cambia scena' })
  await next.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  const tiles = page.locator('[data-preview]')
  const targets = {
    rest: '.preview-scene', hover: 'button', press: 'button', text: 'input', image: '[role="img"]',
    card: 'a[data-card]', link: 'a', drag: 'input[type=range]', disabled: 'button:disabled',
  }
  assert.equal(await tiles.count(), 15)
  assert.equal(await page.locator('.preview-point, .preview-symbol, [data-playing]').count(), 0)
  const target = kind => page.locator('[data-preview="' + kind + '"]').locator(targets[kind])
  for (const [i, kind] of Object.keys(targets).entries()) {
    assert.equal(await tiles.nth(i).getAttribute('data-preview'), kind)
    const control = target(kind)
    assert.ok(await control.isVisible(), kind)
    await control.hover()
    if (kind === 'press') await page.mouse.down()
    await page.waitForTimeout(200)
    const { gesture, cursor, size } = await page.evaluate(async () => {
      const style = getComputedStyle([...document.querySelectorAll(':hover')].at(-1))
      const cursor = style.cursor
      const img = new Image()
      img.src = cursor.split('"')[1]
      await img.decode()
      return { gesture: style.getPropertyValue('--gesture').trim(), cursor, size: [img.naturalWidth, img.naturalHeight] }
    })
    assert.equal(gesture, kind === 'hover' ? 'button' : kind)
    assert.ok(cursor.includes('/cursor-' + kind + '-') && cursor.includes(') 12 12,'), cursor)
    assert.deepEqual(size, [24, 24])
    if (kind === 'press') {
      await page.mouse.up()
      assert.match(await control.innerText(), /1/)
      await page.waitForTimeout(200)
      assert.match(await control.evaluate(el => getComputedStyle(el).cursor), /cursor-hover-/)
    }
  }
  assert.ok(await target('disabled').isDisabled())
  assert.equal(await target('disabled').locator('svg').count(), 0, 'Il cursore basta a indicare Disabled')
  await target('hover').focus()
  await page.keyboard.press('Enter')
  assert.equal(await target('hover').getAttribute('aria-pressed'), 'true')
  assert.ok(await target('hover').locator('.lucide-star').evaluate(el => getComputedStyle(el).fill !== 'none'))
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  assert.match(await target('press').innerText(), /2/)
  await target('text').fill('Agrumi')
  assert.equal(await target('text').inputValue(), 'Agrumi')
  const drag = target('drag')
  await drag.scrollIntoViewIfNeeded()
  const box = await drag.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * .85, box.y + box.height / 2, { steps: 10 })
  await page.mouse.up()
  assert.ok(Number(await drag.inputValue()) > 75)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await target('hover').hover()
  assert.ok(await tiles.evaluateAll(nodes => nodes.every(el => el.getAnimations({ subtree: true }).length === 0)))
  assert.doesNotMatch(await target('hover').evaluate(el => getComputedStyle(el).cursor), /url\(/)
  assert.equal(await target('text').inputValue(), 'Agrumi')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [kind, hash] of [['card', '#componenti/video'], ['link', '#ricetta']]) {
    assert.equal(await target(kind).getAttribute('href'), hash)
    assert.equal(await target(kind).getAttribute('target'), kind === 'card' ? '_blank' : null)
    await simulate(target(kind), a => a.click())
    assert.ok(await page.locator('[data-preview="' + kind + '"] [role=status]').innerText())
    assert.equal(await target('text').inputValue(), 'Agrumi')
    await tiles.first().waitFor()
  }
  const checkIcon = async (control, name) => {
    await page.waitForTimeout(200)
    const cursor = await control.evaluate(el => {
      const hovered = [...document.querySelectorAll(':hover')].at(-1)
      if (!el.contains(hovered)) throw Error('Bersaglio sotto il mouse cambiato')
      return getComputedStyle(hovered).cursor
    })
    assert.ok(cursor.includes('/cursor-' + name + '-') && cursor.includes(') 12 12, '), cursor)
    assert.ok(!cursor.includes('blob:'), cursor)
  }
  const load = page.locator('[data-preview=loading] button')
  await load.click()
  await checkIcon(load, 'loading')
  assert.equal(await load.getAttribute('aria-busy'), 'true')
  await load.press('Enter')
  await page.locator('[data-preview=loading] button:not([aria-busy])').waitFor()
  await checkIcon(load, 'hover')
  assert.ok(await page.locator('[data-preview=loading] [role=status]').innerText())
  const details = page.locator('[data-preview=expand] button')
  await details.hover()
  for (const expanded of [true, false]) {
    await checkIcon(details, expanded ? 'expand' : 'collapse')
    await details.click()
    assert.equal(await details.getAttribute('aria-expanded'), String(expanded))
    await checkIcon(details, expanded ? 'collapse' : 'expand')
  }
  const previous = page.locator('[data-preview=previous] .action-left')
  const nextDrink = page.locator('[data-preview=previous] .action-right')
  const name = page.locator('[data-preview=previous] output')
  const original = await name.innerText()
  await previous.hover()
  await checkIcon(previous, 'previous')
  await previous.click()
  assert.notEqual(await name.innerText(), original)
  await nextDrink.hover()
  await checkIcon(nextDrink, 'next')
  await nextDrink.click()
  assert.equal(await name.innerText(), original)
  const downloads = []
  page.on('download', item => downloads.push(item.suggestedFilename()))
  for (const kind of ['email', 'phone', 'download']) {
    const tile = page.locator('[data-preview=' + kind + ']')
    const control = tile.getByRole('link')
    await control.hover()
    await checkIcon(control, kind)
    assert.ok(await tile.locator('.gesture-key img').isVisible())
    await simulate(control, link => link.press('Enter'))
    assert.ok(await tile.getByRole('status').innerText())
  }
  assert.deepEqual(downloads, [])
  for (const width of [390, 320]) {
    const mobile = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: true })
    await mobile.goto(url)
    const range = mobile.locator('[data-preview="drag"] input')
    await range.scrollIntoViewIfNeeded()
    const bounds = await range.boundingBox()
    await mobile.touchscreen.tap(bounds.x + bounds.width * .8, bounds.y + bounds.height / 2)
    assert.ok(Number(await range.inputValue()) > 65)
    const press = mobile.locator('[data-preview="press"] button')
    await press.tap()
    assert.match(await press.innerText(), /1/)
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(await mobile.locator('.cursor-lens, [data-cursor], .preview-point').count(), 0)
    await mobile.close()
  }
  assert.deepEqual(errors, [])
  console.log('Cursor PASS, quindici esempi, azioni, tastiera, movimento ridotto e touch emulato')
} finally {
  await browser.close()
  await server?.close()
}
