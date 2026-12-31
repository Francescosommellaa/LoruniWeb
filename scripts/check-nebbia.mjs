import { setTheme } from './studio-theme.mjs'
// Use the existing Chrome installation after building both projects.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4214)
const studio = process.argv[3] ? null : await serve('studio', 4215)
const url = (process.argv[3] || 'http://127.0.0.1:4215/') + '#fondamenti/movimento'
const errors = []
const context = await browser.newContext({ viewport: { width: 1440, height: 960 } })
const page = await context.newPage()
page.on('pageerror', e => errors.push(e.message))
page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
const lines = async el => el.evaluate(node => {
  node.scrollIntoView({ block: 'center', behavior: 'instant' })
  const range = document.createRange()
  range.selectNodeContents(node)
  return [...range.getClientRects()]
})
const state = () => page.evaluate(() => {
  const s = getSelection()
  const fog = document.querySelector('.nebbia')
  const front = fog && getComputedStyle(fog, '::after')
  return {
    length: s.toString().length, reverse: s.focusOffset < s.anchorOffset,
    lines: s.rangeCount ? s.getRangeAt(0).getClientRects().length : 0,
    boxes: fog?.childElementCount ?? 0, glow: front ? Number(front.opacity) : 0,
    x: front ? parseFloat(front.left) : null,
  }
})
const drag = async el => {
  const [first, second] = await lines(el)
  await page.mouse.move(first.x + 82, first.y + first.height / 2)
  await page.mouse.down()
  await page.mouse.move(second.x + 130, second.y + second.height / 2, { steps: 10 })
  await page.waitForTimeout(100)
  return first
}

// Sample a strip just inside and outside the selected line, away from the glyphs.
async function ink() {
  const r = await page.evaluate(() => getSelection().getRangeAt(0).getClientRects()[0])
  const shot = await page.screenshot({ clip: { x: Math.round(r.x + 10), y: Math.round(r.y - 8), width: 48, height: 12 } })
  return page.evaluate(async bytes => {
    const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')
    ctx.drawImage(image, 0, 0)
    const red = y => {
      const { data } = ctx.getImageData(0, y, image.width, 1)
      const samples = []
      for (let x = 0; x < data.length; x += 4) samples.push(data[x] - data[x + 1])
      return samples.sort((a,b) => a - b)[Math.floor(samples.length / 2)]
    }
    return [red(0), red(7), red(10)]
  }, Array.from(shot))
}

try {
  await page.goto('http://127.0.0.1:4214/')
  await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  await page.waitForTimeout(1400)
  const copy = page.locator('#bar .bar-copy')
  await drag(copy)
  const smoke = await page.locator('#bar canvas').evaluate(el =>
    el.getContext('2d').getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v))
  const home = await state()
  console.log({ home, smoke })
  assert.ok(home.length > 10 && home.lines === 2)
  assert.equal(smoke, false, 'Il testo non deve emettere fumo')
  assert.equal(home.boxes, home.lines)
  await page.mouse.up()
  await page.keyboard.press('Shift+ArrowLeft')
  await page.waitForTimeout(300)
  assert.equal((await state()).length, home.length - 1)
  assert.equal((await state()).glow, 0)
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(450)
  const samples = page.locator('.nebbia-study p')
  assert.equal(await samples.count(), 2)
  let light
  for (const sample of await samples.all()) {
    await setTheme(page, light === undefined ? 'light' : 'dark')
    const first = await drag(sample)
    const forward = await state()
    assert.ok(forward.glow > 0 && forward.boxes === 2 && !forward.reverse)
    assert.ok(Math.abs(forward.x - first.x - 130) < 14)
    await page.mouse.move(first.x + 4, first.y + 8, { steps: 8 })
    await page.waitForTimeout(100)
    const back = await state()
    assert.ok(back.reverse && back.glow > 0 && back.boxes === 1 && back.x < first.x + 15)
    await page.mouse.up()
    await page.waitForTimeout(350)
    const settled = await state()
    assert.equal(settled.glow, 0)
    assert.equal(settled.length, back.length)
    const [outside, edge, inside] = await ink()
    console.log({ forward, back, outside, edge, inside })
    assert.ok(outside < 5 && edge > outside + 3 && inside > edge + 4 && inside < 85)
    if (light === undefined) light = inside
    else assert.ok(inside > light)
    await page.mouse.click(first.x, first.y + 6)
    await page.waitForTimeout(60)
    assert.equal((await state()).boxes, 0)
  }
  await setTheme(page, 'light')
  await drag(samples.first())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const reduced = await state()
  assert.ok(reduced.boxes === 2 && reduced.glow === 0)
  await page.mouse.up()
  await page.keyboard.press('Shift+ArrowRight')
  await page.waitForTimeout(100)
  assert.equal((await state()).length, reduced.length + 1)
  const selected = await page.evaluate(() => getSelection().toString())
  await page.keyboard.press('Control+c')
  const blank = await page.context().newPage()
  await blank.setContent('<textarea autofocus></textarea>')
  await blank.locator('textarea').focus()
  await blank.keyboard.press('Control+v')
  assert.ok(await blank.locator('textarea').evaluate((el, value) => el.value === value, selected), 'Copia nativa')
  await blank.close()
  await page.emulateMedia({ forcedColors: 'active' })
  assert.equal(await page.locator('.nebbia').isVisible(), false)
  assert.equal((await state()).length, selected.length)
  for (const [width, height] of [[390, 844], [320, 740]]) {
    const touch = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true })
    const session = await touch.context().newCDPSession(touch)
    const finger = (type, x, y) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: x == null ? [] : [{ x, y }],
    })
    async function hold(el) {
      const [row] = await lines(el)
      await finger('touchStart', row.x + 24, row.y + 10)
      await touch.waitForTimeout(850)
      await finger('touchEnd')
      await touch.waitForTimeout(300)
      return touch.evaluate(() => !getSelection().isCollapsed)
    }
    await touch.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><p>Seleziona questa frase di controllo con una pressione prolungata.</p>')
    const supported = await hold(touch.locator('p'))
    await touch.goto(url)
    await touch.waitForTimeout(500)
    const sample = touch.locator('.nebbia-study p').first()
    const native = await hold(sample)
    if (supported) assert.ok(native, 'Pressione prolungata disponibile nel controllo')
    if (!native) {
      console.log(width, 'Pressione prolungata NON VERIFICATA anche sul controllo HTML')
      await sample.evaluate(el => {
        const range = document.createRange()
        range.selectNodeContents(el)
        const selection = getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
      })
      await touch.waitForTimeout(100)
    }
    assert.ok(await touch.evaluate(() => !getSelection().isCollapsed && document.querySelector('.nebbia').childElementCount > 0))
    assert.ok(await touch.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const [row] = await lines(sample)
    const before = await touch.evaluate(() => scrollY)
    await finger('touchStart', row.x + 24, row.y + 10)
    for (let dy = 10; dy <= 140; dy += 10) await finger('touchMove', row.x + 24, row.y + 10 - dy)
    await finger('touchEnd')
    await touch.waitForTimeout(350)
    assert.ok(await touch.evaluate(() => scrollY) > before)
    await touch.close()
    console.log(width, 'Velo e scorrimento touch emulato OK', native ? 'con pressione prolungata' : 'con Range')
  }
  assert.deepEqual(errors, [])
  console.log('Nebbia, movimento ridotto, copia e colori forzati OK')
} finally {
  await browser.close()
  await site.close()
  await studio?.close()
}
