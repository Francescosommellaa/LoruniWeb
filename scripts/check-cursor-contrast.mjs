import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4196, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4196/') + '#componenti/cursor'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  await page.goto(url)
  const scene = page.locator('.scene-image')
  await scene.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  await scene.scrollIntoViewIfNeeded()
  const box = await scene.boundingBox()
  const at = f => Math.round(box.x + box.width * f)

  // Measure the composited pixels along one stroke. A uniform ink can look
  // fine on two separate scenes and vanish on the sun inside Tramonto.
  for (const ramp of [false, true]) {
    if (ramp) await scene.locator('svg').evaluate(el => {
      el.replaceChildren()
      el.style.background = 'linear-gradient(90deg, black 10%, #808080 45% 55%, white 90%)'
    })
    const y = Math.round(box.y + box.height * (ramp ? .56 : .30))
    const snapshot = () => page.screenshot({ clip: { x: at(.09), y: y - 50, width: at(.91) - at(.09), height: 100 } })
    await page.mouse.move(at(.06), y)
    const rest = await snapshot()
    await page.mouse.down()
    await page.mouse.move(at(.94), y, { steps: 18 })
    const trail = await snapshot()
    await page.mouse.up()
    const result = await page.evaluate(async list => {
      const [base, smoke] = await Promise.all(list.map(async bytes => {
        const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
        const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')
        ctx.drawImage(image, 0, 0)
        return ctx.getImageData(0, 0, image.width, image.height)
      }))
      const luma = (d, i) => .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]
      let shadows = 0, highlights = 0, gray = 0, jump = 0
      for (let i = 0; i < base.data.length; i += 4) {
        const light = luma(base.data, i)
        const delta = luma(smoke.data, i) - light
        if (light < 55 && delta > 8) shadows++
        if (light > 200 && delta < -8) highlights++
        if (Math.abs(light - 128) < 1 && Math.abs(delta) > 6) gray++
        if ((i / 4) % base.width) jump = Math.max(jump, Math.abs(delta - luma(smoke.data, i - 4) + luma(base.data, i - 4)))
      }
      return { shadows, highlights, gray, jump }
    }, [Array.from(rest), Array.from(trail)])
    console.log(ramp ? 'Gradiente' : 'Tramonto', result)
    assert.ok(result.shadows > 100 && result.highlights > 100, 'Ombre e luci devono cambiare in direzioni opposte')
    if (ramp) {
      assert.ok(result.gray > 100, 'La scia deve rimanere visibile sul grigio medio')
      assert.ok(result.jump < 16, 'Cambio di tono brusco sul gradiente')
    }
    await page.waitForTimeout(1100)
    assert.ok((await snapshot()).equals(rest), 'Nessuna variazione al termine del tratto')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
