import { build } from 'vite'

// Mount a separate React root only in the browser running the tests.
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  // The page already has the production CSS. Keep styles out of the script under Studio's CSP.
  build: { write: false, cssCodeSplit: false,
    rollupOptions: { input: 'scripts/embedded-reference.tsx', output: { format: 'iife' } } },
})
const content = output.find(chunk => chunk.type === 'chunk').code

export async function bannerReference(page) {
  await page.evaluate(() => {
    const root = document.createElement('div')
    root.id = 'banner-reference'
    document.body.append(root)
  })
  const url = new URL('/banner-reference.js', page.url()).href
  await page.route(url, route => route.fulfill({ contentType: 'text/javascript', body: content }), { times: 1 })
  const script = await page.addScriptTag({ url })
  await script.evaluate(el => el.remove())
  const root = page.locator('#banner-reference')
  await root.locator('.banner-face').waitFor()
  return root
}
