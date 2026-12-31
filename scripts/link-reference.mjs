import { readFileSync } from 'node:fs'
import { build } from 'vite'

// Give the samples their own URL so native history, reload and Back remain testable.
let bundle
export async function linkReference(page) {
  bundle ??= build({
    configFile: false, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: { write: false, rollupOptions: { input: 'scripts/link-reference.tsx', output: { format: 'iife' } } },
  })
  const { output } = await bundle
  // A Ctrl+click in a fresh tab must also resolve through Vite's normal Studio entry.
  const url = new URL('/?link-reference', page.url()).href
  const html = readFileSync('dist-studio/index.html', 'utf8')
    .replace(/<script [^>]+><\/script>/, '')
    .replace('</head>', '<style>' + readFileSync('scripts/link-reference.css', 'utf8') + '</style></head>')
    .replace('</body>', '<script src="/link-reference.js"></script></body>')
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: html }))
  await page.route('**/link-reference.js', route => route.fulfill({
    contentType: 'text/javascript', body: output.find(chunk => chunk.type === 'chunk').code,
  }))
  await page.goto(url)
  await page.locator('.link-states').waitFor()
  await page.evaluate(() => document.fonts.ready)
  return url
}
