// Check the text users can copy under src, including its resolved imports.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { writeFileSync, readFileSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const files = new Map()
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 960 } })
  await page.goto(base + '#fondamenti/movimento')
  await page.locator('.motion-family').first().waitFor()
  function collect(source) {
    const file = 'src/example-' + randomUUID() + '.tsx'
    writeFileSync(file, source, { flag: 'wx' })
    files.set(file, source)
  }
  for (const family of await page.locator('.motion-family').all()) {
    await family.locator('.motion-reuse .collapse-trigger').press('Enter')
    for (const choice of await family.locator('.motion-choices button').all()) {
      await choice.press('Enter')
      collect(await family.locator('.motion-reuse pre code').innerText())
    }
  }
  assert.ok(files.size >= 34)
  const more = page.locator('.motion-shared .collapse-item')
  assert.ok(await more.count() >= 5)
  for (const entry of await more.all()) {
    await entry.locator('.collapse-trigger').press('Enter')
    const code = entry.locator('pre code')
    assert.ok(await code.isVisible())
    collect(await code.innerText())
  }
  execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'), '--ignoreConfig', '--noEmit',
    '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
    'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files.keys()], { stdio: 'inherit' })
  console.log(files.size, 'esempi di riuso compilati')
} finally {
  for (const [file, contents] of files) {
    if (readFileSync(file, 'utf8') === contents) unlinkSync(file)
  }
  await browser.close()
  await server?.close()
}
