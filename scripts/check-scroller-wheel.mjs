import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4697, strictPort: true }, logLevel: 'error',
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  await page.goto((process.argv[3] || 'http://127.0.0.1:4697/') + '#componenti/scroller')
  const rows = page.locator('.loruni-scroller[data-direction=horizontal] [role=region]')
  await rows.first().waitFor()
  assert.equal(await rows.count(), 2)
  for (const row of await rows.all()) {
    await row.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = await row.boundingBox()
    await page.mouse.move(box.x + 80, box.y + 60)
    const top = await page.evaluate(() => scrollY)
    await row.evaluate(n => {
      window.positions = []
      n.addEventListener('scroll', () => window.positions.push(n.scrollLeft))
    })
    await page.mouse.wheel(0, 120)
    await page.waitForTimeout(360)
    const steps = await page.evaluate(() => window.positions)
    console.log('Rotella', steps)
    assert.ok(steps.length >= 4 && steps.every((x, i) => x > (steps[i - 1] ?? 0)))
    assert.equal(steps.at(-1), 120)
    const x = () => row.evaluate(n => n.scrollLeft)
    await page.mouse.wheel(0, 60)
    await page.mouse.wheel(0, 80)
    await page.waitForTimeout(360)
    assert.equal(await x(), 260)
    await page.mouse.wheel(0, -120)
    await page.waitForTimeout(60)
    const before = await x()
    assert.ok(before < 260 && before > 140)
    await page.mouse.wheel(0, 80)
    await page.waitForTimeout(360)
    assert.ok(await x() > before && await x() <= before + 80)
    assert.equal(await page.evaluate(() => scrollY), top)
    await row.evaluate(n => n.scrollLeft = 0)
    await page.mouse.wheel(0, 120)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForTimeout(60)
    assert.equal(await x(), 120)
    await page.mouse.wheel(0, -80)
    assert.equal(await x(), 40)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForTimeout(300)
    assert.equal(await x(), 40)
    await page.mouse.wheel(0, 120)
    await row.dispatchEvent('pointerdown')
    const stop = await x()
    await page.waitForTimeout(300)
    assert.equal(await x(), stop)
  }
} finally {
  await browser.close()
  await server?.close()
}
