import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4564, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const base = process.argv[3] || 'http://127.0.0.1:4564/'

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
  await page.goto(base + '#componenti/skeleton')
  const sample = page.locator('.skeleton-guide .loruni-skeleton').first()
  await sample.waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await sample.scrollIntoViewIfNeeded()
    const pictures = new Set()
    const folds = new Set()
    for (const time of [650, 4350, 8050, 15450, 30250, 59850]) {
      await sample.evaluate(async (node, ms) => {
        const [flow] = node.getAnimations({ subtree: true })
        flow.pause()
        flow.currentTime = ms
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      }, time)
      const image = (await sample.screenshot()).toString('base64')
      assert.ok(!pictures.has(image), 'Il fumo ripete il fotogramma a ' + time + ' ms')
      pictures.add(image)
      const shape = await sample.locator('svg path').evaluateAll(paths =>
        paths.map(path => path.getAttribute('d')).join(' '))
      folds.add(shape)
    }
    assert.equal(folds.size, pictures.size, 'Devono cambiare le curve e non solo la posizione')
  }
  await page.close()
  console.log(width, 'px · sei fasi distinte fino a 59,85 s, entrambi i temi OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
