// The site cancels its own transitions. A standalone recipe must also stop without the site.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

const home = readFileSync('src/Home.tsx', 'utf8')
assert.doesNotMatch(home, /\bgsap\.from\(|line\.style\.transform\s*=/)
for (const name of ['useTargetLine', 'useSceneEntrance']) assert.ok(home.split(name).length >= 3)

const input = resolve('studio/isolated-line.tsx').replaceAll('\\', '/')
const { output } = await build({
  configFile: false, logLevel: 'error',
  plugins: [react(), {
    name: 'isolated-line',
    resolveId(id) { if (id === input) return input },
    load(id) {
      if (id === input) return `
        import { createRoot } from 'react-dom/client'
        import '../src/motion/index.css'
        import { Tratto } from './motion/Bindings'
        createRoot(document.querySelector('main')).render(<Tratto links={[
          {label:'Il bar', href:'#bar'}, {label:'I cocktail', href:'#cocktail'}
        ]} />)
      `
    },
  }],
  build: { write: false, rollupOptions: { input } },
})
const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(5000)
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<main></main>' }))
  await page.goto('http://127.0.0.1/')
  await page.addStyleTag({ content: readFileSync('dist-studio/design-system.css', 'utf8') })
  for (const asset of output.filter(asset => asset.fileName.endsWith('.css'))) {
    await page.addStyleTag({ content: asset.source })
  }
  await page.addScriptTag({ type: 'module', content: output.find(chunk => chunk.isEntry).code })
  const line = page.locator('.motion-target-line')
  const links = page.getByRole('link')
  await links.first().hover()
  assert.ok(await line.evaluate(el => !el.getAnimations().some(a => a.transitionProperty === 'transform')))
  await line.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  await links.last().hover()
  assert.equal(await line.evaluate(el => {
    const slide = el.getAnimations().find(a => a.transitionProperty === 'transform')
    slide.pause()
    slide.currentTime = 190
    return slide.effect.getTiming().duration
  }), 380)
  const target = await links.last().boundingBox()
  assert.ok((await line.boundingBox()).x < target.x)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await line.evaluate(el => el.getAnimations().length), 0)
  const final = await line.boundingBox()
  assert.ok(Math.abs(final.x - target.x) < 1 && Math.abs(final.width - target.width) < 1)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await line.evaluate(el => el.getAnimations().length), 0)
  console.log('Tratto isolato · partenza, 380 ms, interruzione e nessun replay OK')
} finally {
  await browser.close()
}
