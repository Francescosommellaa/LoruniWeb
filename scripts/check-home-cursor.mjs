import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  preview: { host: '127.0.0.1', port: 4189, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4189/'

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'no-preference' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    await page.goto(url)
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1400)
    const home = page.locator('.loruni-bar')
    const lens = home.locator('.cursor-lens')
    const fields = home.locator('.smoke-field')
    const gallery = page.getByRole('button', { name: 'Foto successiva' })
    assert.equal(await home.locator('main button.loruni-button').count(), 5)
    assert.equal(await home.locator('.bar-toggle.loruni-button').count(), 1)
    assert.equal(await fields.count(), 3)
    for (const selector of ['.bar-photos', '#bar', '.bar-detail']) {
      assert.equal(await home.locator(selector + ' .smoke-field').count(), 1, selector)
    }
    assert.equal(await home.locator('#contatti .smoke-field, footer .smoke-field').count(), 0)
    assert.equal(await lens.count(), 0)
    assert.equal(await home.locator('.cursor-optics, feDisplacementMap').count(), 0)
    assert.ok(await gallery.isVisible())
    const smoke = () => fields.first().evaluate(canvas => canvas.getContext('2d')
      .getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0))
    if (touch) {
      const session = await page.context().newCDPSession(page)
      const finger = (type, x, y) => session.send('Input.dispatchTouchEvent', {
        type, touchPoints: x == null ? [] : [{ x, y }],
      })
      const y = Math.round(height * .3)
      await finger('touchStart', 60, y)
      for (let x = 70; x < 200; x += 10) await finger('touchMove', x, y)
      assert.ok(await smoke(), 'Trascinamento orizzontale')
      await finger('touchEnd')
      await finger('touchStart', 120, y)
      for (let dy = 10; dy <= 140; dy += 10) await finger('touchMove', 120, y - dy)
      await finger('touchEnd')
      await page.waitForTimeout(350)
      assert.ok(await page.evaluate(() => scrollY > 0), 'Scorrimento verticale')
      await session.detach()
    } else {
      const cursor = locator => locator.evaluate(el => getComputedStyle(el).cursor)
      await page.mouse.move(1100, 300)
      assert.match(await cursor(home), /cursor-rest-.*12 12/)
      await page.mouse.move(1250, 360, { steps: 6 })
      assert.ok(!await smoke())
      await page.mouse.down()
      assert.ok(!await smoke())
      await page.mouse.move(1080, 460, { steps: 8 })
      await page.mouse.up()
      assert.ok(await smoke())
      await page.waitForTimeout(1100)
      assert.ok(!await smoke())
      await gallery.hover()
      assert.match(await cursor(gallery), /cursor-next-.*12 12, pointer$/)
      assert.match(await cursor(page.getByRole('button', { name: 'Foto precedente' })), /cursor-previous-.*12 12, pointer$/)
      await page.mouse.down()
      assert.match(await cursor(gallery), /cursor-press-/)
      await page.mouse.move(1100, 500, { steps: 5 })
      await page.mouse.up()
      assert.ok(!await smoke(), 'Niente scia dai pulsanti')
      for (const [x, y] of [[56, 205], [140, 400], [520, 800]]) {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x + 115, y, { steps: 7 })
        await page.mouse.up()
        await page.waitForTimeout(50)
        assert.ok(!await smoke(), 'Scia fuori dalla foto di apertura')
      }
      for (const [selector, fraction] of [['.bar-friends', .76], ['.bar-detail', .5]]) {
        const area = home.locator(selector)
        await area.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await page.waitForTimeout(1100)
        const rect = await area.boundingBox()
        const x = rect.x + rect.width * fraction, y = rect.y + rect.height / 2
        await page.mouse.move(x - 70, y)
        await page.mouse.down()
        await page.mouse.move(x + 70, y, { steps: 8 })
        await page.mouse.up()
        const field = fields.nth(selector === '.bar-friends' ? 1 : 2)
        assert.ok(await field.evaluate(canvas => canvas.getContext('2d').getImageData(0, 0,
          canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0)), selector)
        await page.waitForTimeout(1050)
      }
      await home.locator('#bar .bar-copy').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const story = await home.locator('#bar .bar-copy').boundingBox()
      await page.mouse.move(story.x + 5, story.y + 10)
      await page.mouse.down()
      await page.mouse.move(story.x + 180, story.y + 10, { steps: 10 })
      await page.mouse.up()
      assert.ok(await page.evaluate(() => getSelection().toString().length > 0), 'Selezione del testo')
      assert.ok(await fields.evaluateAll(nodes => nodes.every(canvas => !canvas.getContext('2d')
        .getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0))))
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      assert.match(await cursor(page.locator('.bar-cta')), /cursor-link-/)
      assert.match(await cursor(page.locator('.bar-friends')), /cursor-image-/)
      await page.mouse.move(width - 1, 200)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await fields.first().waitFor({ state: 'detached', timeout: 500 })
    assert.equal(await lens.count(), 0)
    await gallery.click()
    assert.ok(await page.locator('.bar-count').innerText().then(text => text.includes('02')))
    await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' })
    assert.equal(await fields.count(), 0)
    assert.equal(await lens.count(), 0)
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Home Cursor PASS', width, height, touch ? 'touch emulato' : 'mouse')
  }
} finally {
  await browser.close()
  await server?.close()
}
