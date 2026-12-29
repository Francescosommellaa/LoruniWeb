import { readFileSync, readdirSync } from 'node:fs'
import { build } from 'vite'

// Use a separate document, never insert test controls into the page being measured.
let bundle
export async function buttonReference(page, theme = 'light') {
  bundle ??= build({
    configFile: false, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: { write: false, rollupOptions: { input: 'scripts/button-reference.tsx', output: { format: 'iife' } } },
  })
  const { output } = await bundle
  const reference = await page.context().browser().newPage({
    viewport: page.viewportSize(),
    ...await page.evaluate(() => ({
      hasTouch: navigator.maxTouchPoints > 0,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'no-preference',
    })),
  })
  const css = readdirSync('dist-studio/assets').filter(name => name.endsWith('.css'))
  await reference.setContent('<!doctype html><html><body><div id="root"></div></body></html>')
  await reference.evaluate(origin => {
    const base = document.createElement('base')
    base.href = origin
    document.head.append(base)
  }, new URL(page.url()).origin + '/')
  await reference.evaluate(value => { document.documentElement.dataset.surface = value }, theme)
  for (const file of ['design-system.css', ...css.map(name => 'assets/' + name)]) {
    await reference.addStyleTag({ content: readFileSync('dist-studio/' + file, 'utf8') })
  }
  await reference.addScriptTag({ content: output.find(chunk => chunk.type === 'chunk').code })
  await reference.locator('section button').first().waitFor({ timeout: 5000 })
  await reference.evaluate(() => document.fonts.ready)
  return reference
}
