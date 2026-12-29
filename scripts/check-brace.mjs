import { freshExample, setTheme } from './studio-theme.mjs'
// Playwright hides native scrollbars by default. Exercise the browser's real track.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4216)
const studio = process.argv[3] ? null : await serve('studio', 4217)
const url = (process.argv[3] || 'http://127.0.0.1:4217/') + '#componenti/brace'
const errors = []
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
page.on('pageerror', e => errors.push(e.message))
page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })

const box = el => el.evaluate(node => {
  const root = node === document.documentElement
  const r = node.getBoundingClientRect()
  const content = node.querySelector(root ? 'main' : 'ul, table').getBoundingClientRect()
  return {
    corner: root ? 0 : parseFloat(getComputedStyle(node).borderTopRightRadius),
    content: [content.x + node.scrollLeft, content.y + node.scrollTop, content.width, content.height],
    x: root ? 0 : r.left + node.clientLeft, y: root ? 0 : r.top + node.clientTop,
    width: node.clientWidth, height: node.clientHeight, top: node.scrollTop, total: node.scrollHeight,
    gutter: root ? innerWidth - node.clientWidth : node.offsetWidth - node.clientWidth - 2 * node.clientLeft,
    bottomGutter: root ? innerHeight - node.clientHeight : node.offsetHeight - node.clientHeight - 2 * node.clientTop,
  }
})

// Measure the native gutter separately from the space reserved for expansion.
async function expandedBox(el, rest, size = 6, horizontal = false) {
  const current = await box(el)
  const delta = size - 3
  assert.deepEqual(current, horizontal
    ? { ...rest, height: rest.height - delta, total: rest.total - delta, bottomGutter: size }
    : { ...rest, width: rest.width - delta, gutter: size })
  return current
}

async function pixels(r, horizontal = false) {
  const clip = horizontal
    ? { x: Math.round(r.x), y: Math.round(r.y + r.height), width: r.width, height: r.bottomGutter }
    : { x: Math.round(r.x + r.width), y: Math.round(r.y), width: r.gutter, height: r.height }
  const shot = await page.screenshot({ clip })
  const result = await page.evaluate(async ({ bytes, horizontal, corner }) => {
    const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const width = horizontal ? img.height : img.width
    const height = horizontal ? img.width : img.height
    const ctx = new OffscreenCanvas(width, height).getContext('2d')
    if (horizontal) ctx.setTransform(0, 1, 1, 0, 0, 0)
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, width, height)
    const rgb = (x, y) => Array.from(data.slice((y * width + x) * 4, (y * width + x) * 4 + 3))
    const rows = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) =>
      rgb(x, y).join() === '231,69,29').filter(Boolean).length)
    const first = rows.findIndex(n => n > 0)
    const last = rows.findLastIndex(n => n > 0)
    const trackX = width - 2
    const trackWidth = y => Array.from({ length: width }, (_, x) => rgb(x, y).join())
      .filter(color => color === rgb(trackX, y).join()).length
    const start = corner + 12
    const end = height - corner - 12
    const accent = ['231,69,29', '244,192,179', '118,47,31']
    const neutral = ['229,229,229', '69,69,72']
    // The antialiased frame can match the neutral rail at an isolated pixel.
    const clear = y => {
      for (let x = 0; x < width; x++) {
        const color = rgb(x, y).join()
        if (accent.includes(color)) return false
        if (!neutral.includes(color)) continue
        if (x > 0 && rgb(x - 1, y).join() === color) return false
        const next = y < corner ? y + 1 : y - 1
        if ((next < corner || next >= height - corner) && rgb(x, next).join() === color) return false
      }
      return true
    }
    const middle = Math.floor((first + last) / 2)
    // Apart from the two outer caps, the thumb and rail must cover the
    // entire strip. A border in the surface colour leaves wedges at the joins.
    const inset = corner + Math.ceil(width / 2)
    let gap = null
    for (let y = inset; y < height - inset && !gap; y++) {
      for (let x = 0; x < width; x++) {
        const color = rgb(x, y).join()
        if (color === '250,250,250' || color === '29,29,33') {
          gap = { x, y, color }
          break
        }
      }
    }
    // At a round end both corners recede while the centre reaches the tip.
    // Compare with the solid rail to allow for antialiasing on either surface.
    const rounded = (tip, sample, direction) => {
      const ink = rgb(trackX, sample)
      const distance = (x, y) => rgb(x, y).reduce((sum, channel, i) => sum + Math.abs(channel - ink[i]), 0)
      const centre = distance(Math.floor(width / 2), tip)
      const inside = tip + direction * Math.ceil(width / 2)
      return [0, width - 1].every(x => distance(x, tip) > centre && distance(x, inside) === 0)
    }
    return {
      gap,
      roundStart: rounded(corner, start, 1),
      roundEnd: rounded(height - corner - 1, end, -1),
      first, last, thickness: Math.max(...rows), cap: rows[first],
      cornersClear: Array.from({ length: corner }, (_, y) => clear(y) && clear(height - y - 1)).every(Boolean),
      before: rgb(trackX, start), after: rgb(trackX, end),
      beforeWidth: trackWidth(start), afterWidth: trackWidth(end),
      edge: rgb(width - 1, middle),
      edgeBefore: rgb(width - 1, start), edgeAfter: rgb(width - 1, end),
    }
  }, { bytes: Array.from(shot), horizontal, corner: r.corner })
  assert.ok(result.cornersClear, 'Traccia e indicatore fuori dagli angoli della cornice')
  assert.equal(result.gap, null, 'Nessun pixel di fondo tra traccia e indicatore')
  assert.deepEqual(result.edge, [231, 69, 29], 'Indicatore a filo del bordo esterno')
  assert.deepEqual(result.edgeBefore, result.before, 'Traccia iniziale a filo')
  assert.deepEqual(result.edgeAfter, result.after, 'Traccia finale a filo')
  return result
}

async function exercise(el, name) {
  await page.mouse.move(20, 20)
  await page.waitForTimeout(350)
  const r = await box(el)
  assert.ok(r.total > r.height && r.top === 0)
  assert.equal(r.gutter, 3, name + ' presa a riposo')
  const rest = await pixels(r)
  assert.equal(rest.thickness, 3)
  assert.equal(rest.afterWidth, 3)
  assert.ok(rest.roundEnd, name + ' estremità neutra arrotondata a riposo')
  assert.ok(rest.first >= r.corner && rest.first < r.corner + 10 && rest.cap < rest.thickness)
  const x = r.x + r.width + Math.floor(r.gutter / 2)
  const y = Math.round(r.y + (rest.first + rest.last) / 2)
  await page.mouse.move(r.x + r.width - 1, y)
  await page.waitForTimeout(350)
  assert.deepEqual(await box(el), r, name + ' il quarto pixel non attiva la barra')
  await page.mouse.move(x, y)
  const mid = await el.evaluate(node => {
    const a = node.getAnimations().find(a => a.transitionProperty === '--brace-inset')
    if (!a) return null
    a.pause()
    a.currentTime = Number(a.effect.getTiming().duration) / 2
    return parseFloat(getComputedStyle(node).getPropertyValue('--brace-inset'))
  })
  assert.ok(mid > 0 && mid < 2, name + ' spessore intermedio')
  assert.equal((await pixels(await expandedBox(el, r, 5))).thickness, 5)
  await el.evaluate(node => node.getAnimations().filter(a => a.transitionProperty === '--brace-inset').forEach(a => a.finish()))
  const active = await expandedBox(el, r)
  const hover = await pixels(active)
  assert.equal(hover.thickness, 6)
  assert.equal(hover.afterWidth, 6)
  await page.mouse.down()
  const travel = (r.height - 2 * r.corner) * (1 - r.height / r.total)
  const distance = Math.round(travel / 2)
  await page.mouse.move(x - 28, y + distance, { steps: 8 })
  await page.waitForTimeout(250)
  const halfway = await box(el)
  const fraction = halfway.top / (r.total - r.height)
  assert.ok(Math.abs(fraction - 0.5) < 0.025, name + ' precisione a metà')
  assert.equal(halfway.width, active.width)
  assert.equal(halfway.gutter, 6)
  assert.deepEqual(halfway.content, r.content)
  const drag = await pixels(halfway)
  assert.equal(drag.thickness, 6)
  assert.equal(drag.beforeWidth, 6)
  assert.equal(drag.afterWidth, 6)
  assert.ok(drag.roundStart && drag.roundEnd, name + ' entrambe le estremità arrotondate durante la presa')
  assert.ok(drag.before[0] - drag.before[1] > 15 && drag.before[0] - drag.before[1] < 145)
  assert.ok(Math.abs(drag.after[0] - drag.after[1]) < 8)
  assert.deepEqual(drag.after, rest.after)
  await page.mouse.move(x, r.y + r.height - 1, { steps: 6 })
  await page.mouse.up()
  await page.mouse.move(20, 20)
  await page.waitForTimeout(350)
  const end = await box(el)
  assert.equal(end.top, r.total - r.height)
  assert.deepEqual(end, { ...r, top: end.top })
  const final = await pixels(end)
  assert.ok(final.last < r.height - r.corner && final.last > r.height - r.corner - 11 && final.thickness === 3)
  assert.equal(final.beforeWidth, 3)
  assert.ok(final.roundStart, name + ' estremità percorsa arrotondata a riposo')
  assert.deepEqual(final.before, drag.before)
  console.log(name, { fraction, progress: drag.before, track: drag.after, width: r.width })
  return drag
}

try {
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(450)

  // Both extremes of the native gutter must grab the thumb.
  const root = page.locator('html')
  const initial = await box(root)
  assert.equal(initial.gutter, 3)
  const rest = await pixels(initial)
  assert.equal(rest.thickness, 3)
  assert.equal(rest.afterWidth, 3)
  const y = Math.round((rest.first + rest.last) / 2)
  for (const x of [initial.width, initial.width + initial.gutter - 1, initial.width - 3]) {
    await page.mouse.move(Math.max(initial.width, x), y)
    await page.waitForTimeout(350)
    await page.mouse.move(x, y)
    await page.waitForTimeout(300)
    const hover = await pixels(await expandedBox(root, initial))
    assert.equal(hover.thickness, 6)
    assert.equal(hover.afterWidth, 6)
    await page.mouse.down()
    await page.mouse.move(x, y + 60, { steps: 6 })
    await page.mouse.up()
    assert.ok((await box(root)).top > 0, 'Presa della barra a x=' + x)
    await page.mouse.move(20, 20)
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForTimeout(350)
    assert.deepEqual(await box(root), initial)
    assert.deepEqual(await pixels(initial), rest)
  }
  const samples = page.locator('.brace-study .brace')
  console.log('Anteprime', await samples.count(), 'Barra pagina', await box(page.locator('html')))
  assert.equal(await samples.count(), 1)
  const [light, dark] = ['light', 'dark'].map(theme => page.locator('.brace-study .brace[data-surface=' + theme + ']'))
  const checkFrame = async sample => {
    assert.equal((await box(sample)).corner, 8)
    assert.equal(await sample.evaluate(el => el.parentElement.getBoundingClientRect().right
      - el.parentElement.clientLeft - el.getBoundingClientRect().right), 0, 'Barra a filo della cornice')
  }
  await checkFrame(light)
  const a = await exercise(light, 'Chiaro')
  await light.focus()
  await page.keyboard.press('Home')
  await page.waitForTimeout(400)
  assert.equal((await box(light)).top, 0)
  await freshExample(page)
  await setTheme(page, 'dark')
  await checkFrame(dark)
  const b = await exercise(dark, 'Scuro')
  assert.ok(a.after[0] > b.after[0] + 90)
  await dark.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  assert.ok(await dark.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
  await page.keyboard.press('PageUp')
  await page.waitForTimeout(400)
  const d = await box(dark)
  assert.ok(d.top < d.total - d.height)
  await page.mouse.move(d.x + 30, d.y + 40)
  await page.mouse.wheel(0, 80)
  await page.waitForTimeout(350)
  assert.equal((await box(dark)).top, d.top + 80)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('header input[type=radio]:checked').focus()
  await setTheme(page, 'light')
  const l = await box(light)
  await page.mouse.move(l.x + l.width + l.gutter - 1, l.y + 20)
  assert.equal((await pixels(await expandedBox(light, l))).thickness, 6)
  assert.equal(await light.evaluate(el => el.getAnimations().length), 0)
  await page.emulateMedia({ forcedColors: 'active' })
  await setTheme(page, 'dark')
  assert.equal(await dark.evaluate(el => getComputedStyle(el).scrollbarColor), 'auto')
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' })
  await page.goto('http://127.0.0.1:4216/')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  await exercise(page.locator('html'), 'Home')
  await page.setViewportSize({ width: 540, height: 844 })
  await page.goto('http://127.0.0.1:4216/cookie-policy')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  const table = page.locator('.legal-table-scroll')
  await table.evaluate(el => scrollBy({ top: el.getBoundingClientRect().bottom - 540, behavior: 'instant' }))
  const t = await box(table)
  assert.equal(t.bottomGutter, 3)
  assert.equal(t.corner, 8)
  const rail = await pixels(t, true)
  assert.equal(rail.thickness, 3)
  assert.equal(rail.afterWidth, 3)
  assert.ok(rail.roundEnd, 'Estremità destra arrotondata a riposo')
  assert.deepEqual(rail.after, a.after)
  const grab = t.x + Math.round((rail.first + rail.last) / 2)
  await page.mouse.move(grab, t.y + t.height - 1)
  await page.waitForTimeout(350)
  assert.deepEqual(await box(table), t, 'La quarta riga non attiva la barra')
  for (const y of [t.y + t.height, t.y + t.height + t.bottomGutter - 1, t.y + t.height - 3]) {
    await page.mouse.move(grab, Math.max(t.y + t.height, y))
    await page.waitForTimeout(350)
    await page.mouse.move(grab, y)
    await page.waitForTimeout(300)
    const active = await expandedBox(table, t, 6, true)
    const hover = await pixels(active, true)
    assert.equal(hover.thickness, 6)
    assert.equal(hover.afterWidth, 6)
    await page.mouse.down()
    await page.mouse.move(grab + 60, y, { steps: 6 })
    await page.mouse.up()
    assert.ok(await table.evaluate(el => el.scrollLeft > 0))
    const progress = await pixels(active, true)
    assert.deepEqual(progress.before, a.before)
    assert.equal(progress.beforeWidth, 6)
    assert.ok(progress.roundStart && progress.roundEnd, 'Estremità orizzontali arrotondate in hover')
    await page.mouse.move(20, 20)
    await table.evaluate(el => { el.scrollLeft = 0 })
    await page.waitForTimeout(350)
    assert.deepEqual(await box(table), t)
    assert.deepEqual(await pixels(t, true), rail)
  }
  console.log('Barra orizzontale a filo e presa su entrambi i bordi OK')
  for (const [width, height] of [[390, 844], [320, 740]]) {
    const mobile = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true })
    await mobile.goto(url)
    await mobile.waitForTimeout(550)
    const sample = mobile.locator('.brace-study .brace').first()
    await sample.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const r = await box(sample)
    const session = await mobile.context().newCDPSession(mobile)
    const finger = (type, y) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: y == null ? [] : [{ x: r.x + 48, y }],
    })
    await finger('touchStart', r.y + 170)
    for (let dy = 10; dy <= 120; dy += 10) await finger('touchMove', r.y + 170 - dy)
    await finger('touchEnd')
    await mobile.waitForTimeout(250)
    assert.ok((await box(sample)).top > 0)
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await mobile.close()
    console.log(width, 'Scorrimento touch emulato OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await studio?.close()
  await site.close()
}
