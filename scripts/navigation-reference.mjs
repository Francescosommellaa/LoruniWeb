import { readFileSync } from 'node:fs'
import { build } from 'vite'

// Give the samples their own URL so native history, reload and Back remain testable.
let bundle
export async function navigationReference(page) {
  bundle ??= build({
    configFile: false, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    // The Studio stylesheet already contains component CSS in its approved cascade order.
    build: { cssCodeSplit: false, write: false, rollupOptions: { input: 'scripts/navigation-reference.tsx', output: { format: 'iife' } } },
  })
  const { output } = await bundle
  const url = new URL('/?navigation-reference', page.url()).href
  const html = readFileSync('dist-studio/index.html', 'utf8')
    .replace(/<script [^>]+><\/script>/, '')
    .replace('</head>', '<style>' + readFileSync('scripts/navigation-reference.css', 'utf8') + '</style></head>')
    .replace('</body>', '<script src="/navigation-reference.js"></script></body>')
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: html }))
  await page.route('**/navigation-reference.js', route => route.fulfill({
    contentType: 'text/javascript', body: output.find(chunk => chunk.type === 'chunk').code,
  }))
  await page.goto(url + '#componenti/navigation-link')
  await page.locator('.navigation-states').waitFor()
  await page.evaluate(() => document.fonts.ready)
  return page.url()
}
