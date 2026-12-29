import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 52666, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:52666/'
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
  await page.goto(base + '#componenti/progress-bar')
  const fills = page.locator('.progress-bar-guide .progress-fill')
  await fills.first().waitFor()
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const colors = await fills.evaluateAll(async nodes => {
      await Promise.all(nodes.flatMap(n => n.getAnimations().map(a => a.finished)))
      const ctx = document.createElement('canvas').getContext('2d')
      return nodes.map(n => {
        if (!n.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
          !n.offsetHeight || !n.offsetWidth) throw Error('Riempimento non visibile')
        ctx.fillStyle = getComputedStyle(n).backgroundColor
        ctx.fillRect(0, 0, 1, 1)
        return Array.from(ctx.getImageData(0, 0, 1, 1).data)
      })
    })
    // Neutral 950 / 50, Earth 500 and Info. Allow only 8-bit rounding of the dark mixes.
    const dark = theme === 'dark'
    const neutral = dark ? [250, 250, 250] : [29, 29, 33]
    const support = dark ? [161, 140, 120] : [101, 67, 33]
    const info = dark ? [172, 192, 234] : [30, 64, 175]
    const expected = [neutral, neutral, info, neutral, support, info, neutral,
      neutral, neutral, neutral, neutral, neutral, neutral]
    assert.equal(colors.length, expected.length)
    for (const [index, color] of colors.entries()) {
      const target = expected[index]
      const rounding = dark && target !== neutral ? 1 : 0
      if (color[3] !== 255 || target.some((v, i) => Math.abs(v - color[i]) > rounding)) {
        failures.push([width, theme, index, color, target])
      }
    }
    const palette = colors.map(c => c.slice(0, 3).join(','))
    console.log(width, theme, Object.fromEntries([...new Set(palette)].map(c => [c, palette.filter(x => x === c).length])))
  }
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
  assert.equal(failures.length, 0, 'Colori fuori ruolo · ' + JSON.stringify(failures.slice(0, 3)))
} finally {
  await browser.close()
  await server?.close()
}
