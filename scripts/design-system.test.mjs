import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

test('il CSS condiviso conserva gli alias e separa errore e azioni', () => {
  const file = 'public/design-system.css'
  assert.ok(existsSync(file), 'Manca il foglio condiviso')
  const css = readFileSync(file, 'utf8')
  assert.match(css, /--colori-semantici-ui-action-primary: var\(--colori-base-earth-200\)/)
  assert.match(css, /--colori-semantici-ui-status-error-foreground: var\(--colori-base-status-red-800\)/)
  assert.doesNotMatch(css, /action-danger/i)
  assert.match(css, /--dimensions-control-height-touch: 3rem/)
  assert.match(css, /--effect-shadow-low: 0px 4px 12px 0px #1d1d211f/)
  assert.match(css, /--gradient-gradients-linear-1: linear-gradient\(72\.57802117422693deg, .*#242121ff 6%/)
  assert.match(css, /--gradient-gradients-radial-1: radial-gradient\(.*#cd451eff 59%/)
  assert.match(css, /--typography-ui-body-m-font-family: 'Arimo'/)
  assert.match(css, /--typography-brand-editorial-m-font-style: italic/)
  assert.equal(css.match(/\.type-(ui|brand)-/g)?.length, 22)
})

test('ogni combinazione ufficiale mantiene il disegno SVG e il file sorgente corretto', () => {
  const { derivatives } = JSON.parse(readFileSync('docs/brand-assets.json', 'utf8'))
  assert.equal(new Set(derivatives.map(d => d.output)).size, 28)
  assert.equal(new Set(derivatives.map(d => d.source)).size, 28)
  for (const { variant, tone, source, output, width, height } of derivatives) {
    const svg = readFileSync(output, 'utf8')
    assert.ok(source.includes(tone === 'ink' ? 'Colore=Nero' : 'Colore=Bianco'))
    if (variant === 'full') assert.ok(source.includes('Tipo=Logo Completo'))
    if (variant === 'horizontal') assert.ok(source.includes('Tipo=Logo Orizzontale'))
    assert.equal(svg.slice(svg.indexOf('>')), readFileSync(source, 'utf8').replaceAll('\r\n', '\n').replace(/^[^>]*/, ''))
    assert.ok(svg.includes(`width="${width}" height="${height}"`))
  }
})

test('il browser riceve solo la favicon ICO ufficiale in ogni pagina', () => {
  for (const file of ['index.html', 'public/logo/index.html']) {
    const icons = readFileSync(file, 'utf8').match(/<link rel="icon"[^>]+>/g)
    assert.equal(icons?.length, 1)
    assert.match(icons[0], /href="(?:%BASE_URL%|\/)favicon\.ico\?v=[a-f0-9]+"/)
  }
  assert.ok(!existsSync('Logo/Favicon.ico') && !existsSync('public/brand/favicon.svg'))
  assert.ok(readFileSync('public/favicon.ico').equals(readFileSync('Logo/Favicon Loruni.ico')))
})
