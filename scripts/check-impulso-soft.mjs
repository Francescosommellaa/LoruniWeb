import { assertKeyboardField, assertPointerField } from './field-focus.mjs'
import { setTheme } from './studio-theme.mjs'
// Build both targets first. Optionally point the Studio checks at the deployed version.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4223)
const studio = process.argv[3] ? null : await serve('studio', 4224)
const url = (process.argv[3] || 'http://127.0.0.1:4224/') + '#fondamenti/movimento'
const errors = []
const vermilion = 'rgb(231, 69, 29)'
const ring = el => el.evaluate(node => {
  const s = getComputedStyle(node)
  return [s.outlineColor, s.outlineWidth, s.outlineOffset, s.outlineStyle]
})
const pulseCount = el => el.evaluate(node => node.getAnimations().filter(a => a.id === 'impulso-soft').length)
const documentBox = el => el.evaluate(node => {
  const { x, y, width, height } = node.getBoundingClientRect()
  return { x: x + scrollX, y: y + scrollY, width, height }
})
async function freeze(el) {
  const time = await el.evaluate(node => {
    const a = node.getAnimations().find(a => a.id === 'impulso-soft')
    if (!a) return null
    a.pause()
    a.currentTime = 90
    return [a.effect.getTiming().duration, a.effect.getTiming().iterations]
  })
  assert.deepEqual(time, [220, 1])
}
const expected = ['rgb(29, 29, 33)', '2px', '2px', 'solid']
const inverse = ['rgb(250, 250, 250)', '2px', '2px', 'solid']

// Read the pixels perpendicular to the top edge, including the space outside the ring.
async function pixels(page, el) {
  const r = await el.boundingBox()
  const shot = await page.screenshot({ clip: {
    x: Math.round(r.x + r.width / 2), y: Math.round(r.y) - 14, width: 1, height: 14,
  } })
  return page.evaluate(async bytes => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(1, 14).getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    const data = ctx.getImageData(0, 0, 1, 14).data
    return Array.from({ length: 14 }, (_, i) => Array.from(data.slice(i * 4, i * 4 + 3)))
  }, Array.from(shot))
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(500)
    const links = page.locator('.scia-study a')
    await links.last().focus()
    await page.keyboard.press('Shift+Tab')
    assert.deepEqual(await ring(links.first()), expected)
    const study = page.locator('.impulso-study')
    const button = study.locator('button'), field = study.locator('input')
    await study.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    // The first Tab can scroll the preceding link clear of the sticky header.
    // Only that scroll is allowed. From the link onward the viewport must stay fixed.
    const position = await documentBox(button)
    const base = await pixels(page, button)
    await page.keyboard.press('Tab')
    assert.ok(await links.last().evaluate(el => el.matches(':focus-visible')))
    assert.deepEqual(await documentBox(button), position)
    const before = await button.boundingBox()
    assert.deepEqual(await pixels(page, button), base)
    await page.keyboard.press('Tab')
    assert.ok(await button.evaluate(el => el.matches(':focus-visible')))
    assert.deepEqual(await ring(button), expected)
    await freeze(button)
    const mid = await pixels(page, button)
    assert.notDeepEqual(mid[8], base[8])
    assert.deepEqual(await button.boundingBox(), before)
    assert.deepEqual(await documentBox(button), position)
    await button.evaluate(el => el.getAnimations().find(a => a.id === 'impulso-soft').play())
    await page.waitForTimeout(350)
    assert.equal(await pulseCount(button), 0)
    const end = await pixels(page, button)
    assert.deepEqual(end, base.map((rgb, i) => i === 10 || i === 11 ? [29, 29, 33] : rgb))
    assert.deepEqual(await button.boundingBox(), before)
    assert.deepEqual(await documentBox(button), position)
    await setTheme(page, 'dark')
    await page.keyboard.press('Tab')
    await freeze(field)
    assert.deepEqual(await ring(field), inverse)
    await page.keyboard.press('Shift+Tab')
    assert.equal(await pulseCount(field), 0)
    await freeze(button)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await pulseCount(button), 0)
    assert.deepEqual(await ring(button), inverse)
    await page.keyboard.press('Tab')
    assert.equal(await pulseCount(field), 0)
    assert.deepEqual(await ring(field), inverse)
    const dark = await pixels(page, field)
    assert.deepEqual(dark.slice(10, 12), [[250, 250, 250], [250, 250, 250]])
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await pulseCount(field), 0)
    await page.keyboard.press('Shift+Tab')
    await freeze(button)
    await page.emulateMedia({ forcedColors: 'active' })
    assert.equal(await pulseCount(button), 0)
    const forced = await ring(button)
    assert.notEqual(forced[0], vermilion)
    assert.equal(forced[0], await page.evaluate(() => {
      const probe = document.createElement('span')
      probe.style.color = 'Highlight'
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }))
    assert.deepEqual(forced.slice(1), expected.slice(1))
    await page.emulateMedia({ forcedColors: 'none' })
    if (width < 700) await field.tap()
    else await field.click()
    await assertPointerField(field)
    await field.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await assertKeyboardField(field)
    assert.deepEqual(await ring(field), inverse)
    if (width < 700) await field.tap()
    else await field.click()
    await assertPointerField(field)
    await field.fill('Cedro')
    assert.equal(await field.inputValue(), 'Cedro')
    await assertPointerField(field)
    for (const route of ['number-input', 'combobox', 'multiselect', 'date-picker', 'time-picker']) {
      await page.goto((process.argv[3] || 'http://127.0.0.1:4224/') + '#componenti/' + route)
      const input = page.locator('article .text-input input:visible:enabled').first()
      const activateEditor = async () => {
        // Embedded controls can cover the centre of a narrow spinbutton.
        const position = await input.evaluate(el => {
          const css = getComputedStyle(el)
          const left = parseFloat(css.paddingLeft)
          const right = el.offsetWidth - parseFloat(css.paddingRight)
          return { x: (left + right) / 2 - el.clientLeft, y: el.offsetHeight / 2 - el.clientTop }
        })
        if (width < 700) await input.tap({ position })
        else await input.click({ position })
        assert.ok(await input.evaluate(el => el === document.activeElement))
      }
      await activateEditor()
      await assertPointerField(input)
      await input.press('Escape')
      await input.press('Shift+Tab')
      await page.keyboard.press('Tab')
      await assertKeyboardField(input)
      await page.emulateMedia({ forcedColors: 'active' })
      await activateEditor()
      await assertKeyboardField(input)
      assert.equal(await pulseCount(input), 0)
      await page.emulateMedia({ forcedColors: 'none' })
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(width, 'Impulso, ritorno, input, movimento ridotto e colori forzati OK', { light: base[0], dark: dark[0] })
    await page.close()
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4223/')
  const preferences = page.getByRole('button', { name: 'Personalizza' })
  await preferences.focus()
  await page.keyboard.press('Shift+Tab')
  assert.deepEqual(await ring(page.locator('.cm__btn').first()), inverse)
  await preferences.click()
  const toggle = page.locator('.section__toggle:enabled').first()
  await toggle.waitFor({ state: 'attached' })
  await page.waitForTimeout(450)
  await page.keyboard.press('Tab')
  await toggle.focus()
  await page.waitForTimeout(400)
  assert.deepEqual(await ring(page.locator('.section__toggle:enabled ~ .toggle__icon').first()), expected)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  const cta = page.locator('.bar-cta')
  await page.locator('.bar-scroll').focus()
  await page.keyboard.press('Shift+Tab')
  assert.deepEqual(await ring(cta), inverse)
  await freeze(cta)
  assert.deepEqual(errors, [])
  console.log('Home, pulsante e preferenze cookie OK')
} finally {
  await browser.close()
  await studio?.close()
  await site.close()
}
