// After both builds, pass an existing Playwright installation and optionally a screenshot directory.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const screenshots = process.argv[3]
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []
const outline = '/brand/outline-paper.svg'

async function checkPage(page, url, studio, label) {
  const check = (ok, message) => { if (!ok) failures.push(label + ' ' + message) }
  page.on('pageerror', error => failures.push(label + ' ' + error.message))
  page.on('console', entry => { if (entry.type() === 'error') failures.push(label + ' ' + entry.text()) })
  await page.goto(url + (studio ? '#fondamenti/colori' : ''))
  if (studio) {
    await page.locator('a.identity').focus()
    const warm = await page.locator('link[rel=preload][as=image]').evaluateAll(links => links.map(l => new URL(l.href).pathname))
    check(warm.includes(outline) && !warm.includes('/brand/icon-paper.svg'), 'preload ' + warm.join(', '))
    await page.keyboard.press('Enter')
  } else {
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
  }
  const scene = page.locator(studio ? '.hero' : '#contatti')
  const mark = scene.locator('img')
  await mark.evaluate(img => img.decode())
  await page.evaluate(() => document.fonts.ready)
  await scene.scrollIntoViewIfNeeded()
  const src = await mark.getAttribute('src')
  check(src === outline, 'pittogramma ' + src)
  check(await mark.evaluate(img => {
    const { width, height } = img.getBoundingClientRect()
    return img.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && width > 0 &&
      Math.abs(height - width * 229 / 147) < 1 && img.alt === '' && img.ariaHidden === 'true'
  }), 'visibilità, proporzioni o semantica')
  if (screenshots) await scene.screenshot({ path: join(screenshots, label + '.png'), animations: 'disabled' })
  if (studio) {
    await page.locator('.gallery a[href="#fondamenti/marchio"]').click()
    for (const variant of ['icon', 'outline']) {
      await page.locator('.marks.' + variant + ' img').evaluate(img => img.decode())
    }
  }
}

try {
  for (const root of ['studio', '.']) {
    const server = await preview({ root, preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
    try {
      for (const [width, height] of [[1440, 960], [390, 844]]) {
        for (const colorScheme of ['light', 'dark']) {
          for (const reducedMotion of ['no-preference', 'reduce']) {
            const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700, colorScheme, reducedMotion })
            const label = [root === 'studio' ? 'studio' : 'contatti', width, colorScheme, reducedMotion].join('-')
            await checkPage(page, server.resolvedUrls.local[0], root === 'studio', label)
            await page.close()
          }
        }
      }
    } finally {
      await server.close()
    }
  }
  assert.deepEqual(failures, [])
  console.log('PASS · Studio e Contatti, desktop e mobile, due temi e movimento normale e ridotto')
} finally {
  await browser.close()
}
