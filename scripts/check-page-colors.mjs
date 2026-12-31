import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { build, preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, rollupOptions: { input: 'scripts/page-colors.tsx', output: { format: 'iife' } } },
})
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 53714, strictPort: true }, logLevel: 'error',
})
const failures = []

// Diagnostic proxy for warm red-orange area, including gradient stops and Earth 200.
// Do not use this as a substitute for checking individual roles or pages with photos.
async function warmth(page, name) {
  const shot = await page.screenshot({ fullPage: true,
    path: process.argv[3] && process.argv[3] + '-' + name + '.png' })
  const share = await page.evaluate(async png => {
    const bytes = Uint8Array.from(atob(png), c => c.charCodeAt(0))
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const { data } = ctx.getImageData(0, 0, image.width, image.height)
    let warm = 0
    for (let i = 0; i < data.length; i += 4) {
      const red = data[i] - data[i + 1]
      const green = data[i + 1] - data[i + 2]
      if (data[i] >= 120 && red >= 34 && green >= 4 && green < .65 * red) warm++
    }
    return 400 * warm / data.length
  }, shot.toString('base64'))
  console.log(name, share.toFixed(2) + '%')
  if (share > 10) failures.push([name, share])
}

async function check(width, height) {
  const options = { viewport: { width, height }, hasTouch: width < 700, reducedMotion: 'reduce' }
  const overview = await browser.newPage(options)
  await overview.goto('http://127.0.0.1:53714/#panoramica')
  await overview.locator('.hero img').waitFor()
  assert.equal(await overview.locator('.gallery .cover').count(), 9)
  const styles = await overview.evaluate(() => Array.from(document.styleSheets, s => s.href).filter(Boolean))
  for (const theme of ['light', 'dark']) {
    const id = theme + '-' + width
    await setTheme(overview, theme)
    await overview.evaluate(() => document.fonts.ready)
    await warmth(overview, 'studio-' + id)

    const page = await browser.newPage(options)
    await page.route('**/composition', route => route.fulfill({ contentType: 'text/html',
      body: '<!doctype html><html data-surface="' + theme + '"><body><div id="root"></div></body></html>' }))
    await page.goto('http://127.0.0.1:53714/composition')
    for (const url of styles) await page.addStyleTag({ url })
    await page.addScriptTag({ content: output.find(chunk => chunk.type === 'chunk').code })
    await page.getByRole('button', { name: 'Pubblica carta' }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await warmth(page, 'composizione-' + id)
    const errors = await page.evaluate(() => {
      const dark = document.documentElement.dataset.surface === 'dark'
      const ink = dark ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)'
      const secondary = 'rgb(237, 237, 237)'
      const problems = []
      function expect(selector, count, property, expected) {
        const nodes = [...document.querySelectorAll(selector)]
        if (nodes.length !== count) problems.push([selector, nodes.length])
        for (const node of nodes) {
          let value = getComputedStyle(node).getPropertyValue(property)
          if (selector === '.progress-fill') {
            // Chrome serializes a dark color-mix as color(srgb …), even for a neutral fill.
            const ctx = document.createElement('canvas').getContext('2d')
            ctx.fillStyle = value
            ctx.fillRect(0, 0, 1, 1)
            value = ctx.getImageData(0, 0, 1, 1).data.join(',')
          }
          if (!node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
            !node.getBoundingClientRect().width || !node.getBoundingClientRect().height || value !== expected) {
            problems.push([selector, property, value])
          }
        }
      }
      expect('.control-surface[data-variant="primary"]', 1, 'background-color', 'rgb(179, 68, 31)')
      expect('.control-surface[data-variant="secondary"]', 4, 'background-color', secondary)
      expect('.loruni-avatar', 2, 'color', ink)
      expect('.loruni-avatar', 2, 'background-color', dark ? 'rgb(69, 69, 72)' : secondary)
      expect('.loruni-badge[data-variant="neutral"]', 1, '--badge-ink', 'rgb(69, 69, 72)')
      expect('.misura-fill', 2, 'stroke', ink)
      expect('.progress-fill', 1, 'background-color', dark ? '250,250,250,255' : '29,29,33,255')
      expect('.griglia-croci span', 4, 'color', ink)
      expect('.elastic-choice .loruni-field:has(input:checked)', 2, 'border-top-color', ink)
      if (document.documentElement.scrollWidth > innerWidth) problems.push('overflow')
      return problems
    })
    if (errors.length) failures.push([id, errors])

    const option = page.locator('label').filter({ has: page.getByText('Speziato', { exact: true }) })
    assert.equal(await option.getByRole('checkbox').isChecked(), false)
    await option.click()
    assert.equal(await option.getByRole('checkbox').isChecked(), true)
    assert.equal(await page.locator('input:checked').count(), 3)
    const menu = page.getByRole('button', { name: 'Altri formati' })
    await menu.press('ArrowDown')
    await page.getByRole('group', { name: 'Altri formati' }).getByRole('button').first().waitFor()
    await page.locator('.action-popup button:focus').waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.split-button button:focus-visible').waitFor()
    assert.equal(await menu.evaluate(n => getComputedStyle(n).outlineColor), theme === 'dark' ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)')
    await page.close()
  }
  await overview.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server.close()
}
