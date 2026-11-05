import { createHash } from 'node:crypto'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const sha256 = (data) => createHash('sha256').update(data).digest('hex')
const outputs = new Map()
const sourceFiles = []

async function inventory(directory) {
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const file = resolve(directory, entry.name)
    if (entry.isDirectory()) await inventory(file)
    else sourceFiles.push({ path: relative(root, file).replaceAll('\\', '/'), sha256: sha256(await readFile(file)) })
  }
}
await inventory(resolve(root, 'Logo'))

// Crop only the export canvas, with a safety inset around unchanged original paths.
const forms = {
  full: { type: 'logo', viewBox: '74.5 109 291 62', width: 291, height: 62 },
  wordmark: { type: 'Watermark', viewBox: '106.5 109 227 62', width: 227, height: 62 },
  icon: { type: 'Icon', viewBox: '103 79 74 122', width: 74, height: 122 },
}
const derivatives = []
for (const [variant, spec] of Object.entries(forms)) {
  for (const tone of ['ink', 'paper']) {
    const transparent = variant === 'full'
    const background = transparent ? 'Transparent' : tone === 'ink' ? 'Light' : 'Dark'
    const corner = transparent ? 'None' : 'Default'
    const text = tone === 'ink' ? 'dark' : 'Light'
    const source = `Logo/SVG/Type=${spec.type}, background=${background}, Corner=${corner}, Text=${text}.svg`
    const svg = (await readFile(resolve(root, source), 'utf8')).replaceAll('\r\n', '\n')
    const paths = svg.match(/<path\b[^>]*\/>/g)
    if (!paths?.length || /<(script|image|foreignObject)\b/i.test(svg)) throw new Error(`Unexpected artwork: ${source}`)
    const output = `public/brand/${variant}-${tone}.svg`
    outputs.set(output, Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${spec.height}" viewBox="${spec.viewBox}" fill="none">\n${paths.join('\n')}\n</svg>\n`))
    derivatives.push({ variant, tone, source, output, viewBox: spec.viewBox, width: spec.width, height: spec.height, pathsUnchanged: true })
  }
}

// Keep the original square canvas for application icons; no promise of transparency for JPG.
const faviconSource = 'Logo/SVG/Type=Icon, background=Light, Corner=Default, Text=dark.svg'
const favicon = (await readFile(resolve(root, faviconSource), 'utf8')).replaceAll('\r\n', '\n')
outputs.set('public/brand/favicon.svg', Buffer.from(favicon.replace('</svg>', '<style>@media(prefers-color-scheme:dark){path{fill:#fafafa}rect{fill:#171717}}</style></svg>')))
// The supplied ICO remains the fallback in browsers that do not support SVG favicons.
outputs.set('public/favicon.ico', await readFile(resolve(root, 'Logo/Favicon.ico')))
outputs.set('public/brand/apple-touch-icon.png', await readFile(resolve(root, 'Logo/PNG/Type=Icon, background=Dark, Corner=Rounded, Text=Light.png')))
outputs.set('docs/brand-assets.json', Buffer.from(`${JSON.stringify({ version: 1, sourceDirectory: 'Logo', sourceFiles, derivatives, appIcons: { favicon: faviconSource, appleTouchIcon: 'Logo/PNG/Type=Icon, background=Dark, Corner=Rounded, Text=Light.png' } }, null, 2)}\n`))

for (const [file, content] of outputs) {
  const target = resolve(root, file)
  if (check) {
    if (!(await readFile(target)).equals(content)) throw new Error(`Stale brand asset: ${file}. Run pnpm brand:sync.`)
  } else {
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, content)
  }
}
console.log(`${check ? 'Checked' : 'Generated'} ${outputs.size} outputs from ${sourceFiles.length} preserved brand originals.`)
