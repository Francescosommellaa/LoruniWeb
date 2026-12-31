// Same Chrome and built Studio as controls:dom. No fixture or probe ships with Studio.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { build, preview } from 'vite'
import { inspectCatalog } from './disabled-catalog.mjs'
import { inspectInteractions } from './disabled-interactions.mjs'
import { assertDisabledAction, ratio } from './disabled-contrast.mjs'
import { disabledInk, fixedContrast, fixedInk } from './disabled-reference.mjs'

const chrome = process.env.CHROME_BIN || ({
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})[process.platform] || 'google-chrome'

// Cross-check the rendered index against the registrations, including visualPages.
const registry = readFileSync('studio/Studio.tsx', 'utf8')
const routes = [...registry.matchAll(/\bhref:\s*['"](#componenti\/[\w-]+)['"]/g)].map(m => m[1]).sort()
assert.ok(routes.length > 0 && new Set(routes).size === routes.length, 'Registro componenti vuoto o duplicato')

const html = readFileSync('dist-studio/index.html', 'utf8')
const probe = '(' + inspectCatalog + ')(' + [ratio, disabledInk, inspectInteractions, fixedInk, fixedContrast].join(', ') + ')'
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, rollupOptions: {
    input: fileURLToPath(new URL('./embedded-reference.tsx', import.meta.url)), output: { format: 'iife' },
  } },
})
const embedded = output.find(chunk => chunk.type === 'chunk').code
const server = await preview({
  root: 'studio', logLevel: 'error', preview: { host: '127.0.0.1', port: 0 },
  plugins: [{
    name: 'local-disabled-catalog',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/disabled-reference.js') {
          return res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(embedded)
        }
        const reference = /^\/disabled-reference\/(light|dark)$/.exec(req.url)
        if (reference) {
          return res.writeHead(200, { 'Content-Type': 'text/html' }).end(html
            .replace('<html ', '<html data-surface="' + reference[1] + '" ')
            .replace(/src="\/assets\/index-[^"]+\.js"/, 'src="/disabled-reference.js"'))
        }
        if (req.url === '/catalog.js') {
          return res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(probe)
        }
        if (req.url === '/') {
          return res.writeHead(200, { 'Content-Type': 'text/html' })
            .end(html.replace('<head>', '<head><script src="/catalog.js"></script>'))
        }
        // Desktop Chrome clamps the outer window to 500px. Use a real nested viewport.
        const match = /^\/viewport\/(\d+)x(\d+)$/.exec(req.url)
        if (!match) return next()
        res.writeHead(200, { 'Content-Type': 'text/html' }).end(
          '<!doctype html><body><iframe width="' + match[1] + '" height="' + match[2] + '" src="/#componenti"></iframe>')
      })
    },
  }],
})

async function check(width, height, forced) {
  const size = width + 'x' + height
  const name = size + (forced ? ' · colori forzati' : ' · colori standard')
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/viewport/' + size
  const { stdout } = await promisify(execFile)(chrome, ['--headless', '--disable-background-networking',
    '--window-size=1600,1100', '--force-prefers-reduced-motion', ...(forced ? ['--force-high-contrast'] : []),
    '--virtual-time-budget=30000', '--dump-dom', url], { timeout: 60000, maxBuffer: 8 * 1024 * 1024, windowsHide: true })
  const raw = /<body[^>]* data-catalog="([^"]+)"/.exec(stdout)?.[1]
  assert.ok(raw, name + ' · sonda non eseguita')
  const report = JSON.parse(decodeURIComponent(raw))
  assert.deepEqual(report.errors, [], name + ' · ' + report.errors.join('\n'))
  assert.equal(report.size, size)
  assert.equal(report.forced, forced)
  assert.equal(report.complete, true, name + ' · verifica interrotta a ' + report.at)
  for (const theme of ['light', 'dark']) {
    const rows = report.rows.filter(row => row.theme === theme)
    assert.deepEqual(rows.map(row => row.route).sort(), routes, name + ' · ' + theme)
    assert.ok(rows.some(row => row.demos > 0 && row.controls > 0), 'Nessuna demo Disabled verificata')
    const paths = report.interactions.filter(row => row.theme === theme)
    assert.deepEqual(paths.map(row => row.route).sort(), routes, name + ' · percorsi dopo il gesto')
    for (const route of ['select', 'combobox', 'multiselect', 'date-picker', 'time-picker', 'feedback', 'modal',
      'destructive-action-modal', 'destructive-confirmation-input', 'fieldset', 'progress-bar', 'number-input',
      'action-button', 'scroller', 'banner', 'breadcrumbs', 'file-upload']) {
      assert.ok(paths.some(row => row.route === '#componenti/' + route && row.states > 0), name + ' · ' + route)
    }
    console.log('Interazioni', name, theme, '·', paths.reduce((n, r) => n + r.opened, 0), 'aperture,',
      paths.reduce((n, r) => n + r.states, 0), 'verifiche Disabled dopo il gesto')
    console.log('Disabled', name, theme, '·', rows.length, 'schede,',
      rows.filter(row => row.controls).length, 'con stati bloccati,', rows.reduce((n, row) => n + row.demos, 0), 'demo dedicate')
  }
  const states = theme => report.rows.filter(row => row.theme === theme).map(row => [row.route, row.controls, row.demos])
  assert.deepEqual(states('dark'), states('light'), name + ' · stati mancanti al cambio di tema')
  for (const { colors, variant, surface, at } of report.actions) {
    try {
      assertDisabledAction(colors, variant, surface)
    } catch (error) {
      throw new Error(name + ' · ' + at, { cause: error })
    }
  }
  return report.rows.map(({ route, theme, demos, controls }) => [route, theme, demos, controls > 0])
}

try {
  let catalog
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const forced of [false, true]) {
      const current = await check(width, height, forced)
      catalog ??= current
      assert.deepEqual(current, catalog, 'Schede o demo mancanti al cambio di viewport o colori')
    }
  }
} finally {
  await server.close()
}
