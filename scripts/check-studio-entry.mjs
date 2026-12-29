import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { build, preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
// Produce different JS and CSS bytes without editing the sources or the build on disk.
const { output } = await build({
  root: 'studio', logLevel: 'error', build: { write: false, minify: false, cssMinify: false },
})
const adjacent = new Map(output.map(file => [
  '/' + file.fileName, file.type === 'chunk' ? file.code : file.source,
]))
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4861, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const base = 'http://127.0.0.1:4861/'
const failures = []
try {
  for (const [hash, selector] of [
    ['#panoramica', '.hero'], ['#fondamenti/colori', '.reader'], ['#componenti', '.index-group'],
    ['#componenti/button', '.component-example'], ['#componenti/video', '.video-guide video'],
  ]) {
    for (const ext of ['css', 'js']) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
      const label = hash + ' · ' + ext
      const issues = []
      const entries = []
      page.on('pageerror', e => issues.push(e.message))
      page.on('response', r => {
        if (r.status() >= 400) issues.push(r.url())
        if (!['stylesheet', 'script', 'document'].includes(r.request().resourceType())) return
        const headers = r.headers()
        if (headers['cache-control'] !== 'private, no-store') issues.push('cache ' + r.url())
        if (!r.url().includes('/assets/')) return
        const type = headers['content-type'].split(';')[0]
        if (type !== 'text/css' && !/^(application|text)\/javascript$/.test(type)) issues.push(type + ' ' + r.url())
      })
      // A single request reaches the other deployment. Pages serves the HTML shell on a miss.
      await page.route('**/assets/*.' + ext, route => {
        const path = new URL(route.request().url()).pathname
        entries.push(path)
        const asset = adjacent.get(path)
        const contentType = asset ? (ext === 'css' ? 'text/css' : 'text/javascript') : 'text/html'
        return route.fulfill({
          status: 200, contentType, body: asset ?? adjacent.get('/index.html'),
          headers: { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' },
        })
      })
      await page.goto(base + hash)
      await page.waitForTimeout(740)
      assert.equal(entries.length, 1, label)
      const path = entries[0]
      if (!adjacent.has(path)) issues.push('asset assente ' + path)
      else assert.notEqual(adjacent.get(path), readFileSync('dist-studio' + path, 'utf8'), label)
      if (!await page.locator(selector).first().isVisible()) issues.push('contenuto non visibile')
      if (!await page.evaluate(() => {
        const header = document.querySelector('header')
        return header && getComputedStyle(header).display === 'flex' &&
          getComputedStyle(document.body).margin === '0px' && document.documentElement.scrollWidth <= innerWidth
      })) issues.push('layout')
      if (issues.length) failures.push([label, ...issues])
      console.log(label, issues.length ? issues.join(', ') : 'OK')
      await page.close()
    }
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server.close()
}
