import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4192, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4192/') + '#componenti/'
const errors = []

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width !== 1440
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    page.setDefaultTimeout(5000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    const session = await page.context().newCDPSession(page)
    const finger = (type, x, y) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: x == null ? [] : [{ x, y }],
    })
    async function gesture(name) {
      const cursor = await page.evaluate(() => getComputedStyle([...document.querySelectorAll(':hover')].at(-1)).cursor)
      assert.ok(cursor.includes('/cursor-' + name + '-') && cursor.includes(') 12 12,'), name + ' · ' + cursor)
    }
    const ink = () => page.locator('.smoke-field').evaluateAll(nodes => nodes.some(canvas =>
      canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 8)))
    async function stroke(target, expectSmoke) {
      await target.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const box = await target.boundingBox()
      const x = box.x + box.width * .25, y = box.y + box.height * .52
      if (touch) await finger('touchStart', x, y)
      else {
        await page.mouse.move(x, y)
        await page.mouse.down()
      }
      assert.equal(await ink(), false, 'Pressione ferma')
      for (let i = 1; i <= 8; i++) {
        const to = x + box.width * i / 16
        if (touch) await finger('touchMove', to, y)
        else await page.mouse.move(to, y)
      }
      await page.waitForTimeout(60)
      assert.equal(await ink(), expectSmoke, String(target))
      if (!touch && expectSmoke) await gesture('draw')
      if (touch) await finger('touchEnd')
      else await page.mouse.up()
      await page.waitForTimeout(1050)
      assert.ok(!await ink())
    }
    await page.goto(url + 'cursor')
    await page.locator('.smoke-stage').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await stroke(page.locator('.scene-image'), true)
    await stroke(page.locator('.preview-sunset'), false)
    await stroke(page.locator('[data-preview=rest] .preview-scene'), false)
    if (!touch) await gesture('rest')
    assert.equal(await page.locator('.cursor-previews .smoke-field').count(), 0)
    const video = page.locator('.loruni-video video').first()
    const control = page.locator('.loruni-video button').first()
    await video.waitFor()
    await stroke(video, true)
    assert.ok(await video.evaluate(v => v.paused && v.currentTime === 0))
    if (!touch) {
      await control.hover()
      await gesture('play')
      await control.click()
      await page.waitForFunction(() => !document.querySelector('video').paused)
      await gesture('pause')
      await control.press('Space')
      await page.waitForFunction(() => document.querySelector('video').paused)
      await gesture('play')
    }
    await page.goto(url + 'video')
    await video.waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(500)
    await stroke(video, true)
    assert.ok(await video.evaluate(v => v.paused && v.currentTime === 0), 'Un tratto non avvia il filmato')
    if (!touch) {
      await video.hover()
      await gesture('play')
    }
    const toggle = () => touch ? video.tap() : video.click()
    await toggle()
    await page.waitForFunction(() => !document.querySelector('video').paused)
    if (!touch) await gesture('pause')
    await stroke(video, true)
    assert.ok(await video.evaluate(v => !v.paused), 'Un tratto non interrompe la riproduzione')
    await toggle()
    await page.waitForFunction(() => document.querySelector('video').paused)
    await stroke(page.locator('.video-controls input').first(), false)
    assert.equal(await page.locator('.video-controls .smoke-field').count(), 0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => !document.querySelector('.smoke-field, [data-cursor]'))
    assert.ok(await control.isVisible())
    await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' })
    assert.equal(await page.locator('.smoke-field, [data-cursor]').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(width, 'px · immagine, miniature, video, clic, trascinamento e preferenze OK')
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
