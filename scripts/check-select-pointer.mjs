import { fieldGuide, freshExample, setTheme } from './studio-theme.mjs'
// Chrome normally runs headless with scrollbars hidden. Check the painted popup.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4279, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4279/') + '#componenti/select'
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })

async function pointer(panel) {
  const field = panel.getByRole('combobox', { name: 'Ruolo' })
  const opened = () => panel.getByRole('listbox').evaluate(el =>
    Promise.all(el.getAnimations().filter(a => a.transitionProperty === 'transform').map(a => a.finished)))
  const hovered = () => page.evaluate(() => getComputedStyle([...document.querySelectorAll(':hover')].at(-1)).cursor)
  await field.hover()
  assert.match(await hovered(), /cursor-hover-.*12 12/)
  await field.click()
  await opened()
  const item = panel.getByRole('option', { name: 'Barista' })
  await item.hover()
  assert.match(await hovered(), /cursor-hover-.*12 12/)
  await item.locator('svg').hover()
  assert.match(await hovered(), /cursor-hover-.*12 12/)
  await page.mouse.down()
  assert.match(await hovered(), /cursor-press-.*12 12/)
  await page.mouse.up()
  assert.equal(await field.innerText(), 'Barista')
  await field.click()
  await opened()
  const disabled = panel.getByRole('option', { name: 'Responsabile' })
  await disabled.hover()
  assert.match(await hovered(), /cursor-disabled-.*12 12/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await item.hover()
  assert.equal(await hovered(), 'pointer')
  await page.keyboard.press('Escape')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForTimeout(320)
}

async function brace(panel, theme) {
  const field = panel.getByRole('combobox', { name: 'Fascia oraria' })
  await field.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await field.click()
  await page.waitForTimeout(320)
  const list = panel.getByRole('listbox')
  const measure = () => list.evaluate(el => {
    const row = el.querySelector('[role="option"]')
    const box = el.getBoundingClientRect()
    const item = row.getBoundingClientRect()
    return {
      gutter: el.offsetWidth - el.clientWidth, right: box.right, top: box.top, height: box.height,
      content: [item.left, item.width, item.height], scroll: el.scrollTop, range: el.scrollHeight - el.clientHeight,
    }
  })
  const rest = await measure()
  assert.ok(rest.range > 0)
  assert.equal(rest.gutter, 3, 'Brace a riposo')
  const x = Math.round(rest.right)
  const y = Math.round(rest.top + rest.height / 2)
  await page.mouse.move(x - 4, y)
  await page.waitForTimeout(300)
  assert.deepEqual(await measure(), rest, 'Il quarto pixel non è la barra')
  await page.mouse.move(x - 2, y)
  await page.waitForTimeout(300)
  assert.deepEqual(await measure(), { ...rest, gutter: 6 }, 'Brace espansa senza spostare le opzioni')
  await page.keyboard.press('End')
  await page.waitForTimeout(300)
  const end = await measure()
  assert.equal(end.scroll, end.range)
  assert.equal(end.gutter, 6)
  const shot = await page.screenshot({ clip: { x: x - 6, y: Math.round(end.top), width: 6, height: end.height } })
  const colors = await page.evaluate(async bytes => {
    const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, img.width, img.height)
    const rows = []
    for (let i = 0; i < data.length; i += img.width * 4) {
      const row = Array.from({ length: img.width }, (_, x) => data.slice(i + x * 4, i + x * 4 + 3).join())
      if (row.every(pixel => pixel === row[0])) rows.push(row[0])
    }
    return rows
  }, [...shot])
  assert.ok(colors.includes('231,69,29'), 'Indicatore Vermilion visibile')
  assert.ok(colors.includes(theme === 'Fondo scuro' ? '118,47,31' : '244,192,179'),
    'Traccia percorsa visibile · ' + theme)
  await page.mouse.move(x - 5, end.top + end.height - 40)
  await page.mouse.down()
  await page.mouse.move(x - 5, end.top + 20, { steps: 10 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  assert.equal((await measure()).scroll, 0, 'Trascinamento fino alla prima fascia')
  assert.equal(await field.getAttribute('aria-expanded'), 'true')
  await page.mouse.move(x - 24, y)
  await page.waitForTimeout(300)
  assert.equal((await measure()).gutter, 3)
  await page.keyboard.press('Escape')
}

try {
  for (const test of [pointer, brace]) {
    for (const name of ['Fondo chiaro', 'Fondo scuro']) {
      await page.goto(url)
      if (/scuro|dark/.test(name)) await freshExample(page)
      await setTheme(page, name)
      const panel = fieldGuide(page, name)
      await panel.waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(320)
      try {
        await test(panel, name)
        console.log(name, test.name, 'PASS')
      } catch (error) {
        console.error(name, test.name, error)
        process.exitCode = 1
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
