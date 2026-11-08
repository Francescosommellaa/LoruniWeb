import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'
import { legalConfig, legalDocuments, legalPagesAreComplete } from '../src/lib/legal-config.ts'

const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
if (!/<title>[^<]*<\/title>/.test(html) || !/<meta name="description" content="[^"]*"\s*\/>/.test(html) || !html.includes('<div id="root"></div>')) {
  throw new Error('Index metadata changed: update legal page generation before building.')
}
// Reuse the installed Vite/React toolchain. No server or extra runtime is shipped.
// A fixed ignored workspace directory is used; no recursive deletion is needed.
const prerenderDirectory = fileURLToPath(new URL('../node_modules/.tmp/legal-prerender/', import.meta.url))
await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/pages/legal/render.tsx',
    outDir: prerenderDirectory,
    emptyOutDir: false,
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { renderLegalDocument } = await import(pathToFileURL(`${prerenderDirectory}/render.mjs`).href)
for (const document of legalDocuments) {
  const result = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(document.title)} — Loruni</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escape(document.description)}" />`)
    .replace('</head>', `  <link rel="canonical" href="${legalConfig.siteUrl}${document.path}" />\n${!legalPagesAreComplete ? '    <meta name="robots" content="noindex, follow" />\n' : ''}  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${renderLegalDocument(document.id)}</div>`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript>Il documento è consultabile senza JavaScript. Il pannello delle preferenze richiede JavaScript.</noscript>')
  await writeFile(new URL(`../dist${document.path}.html`, import.meta.url), result)
}
console.log(`Generated ${legalDocuments.length} legal HTML entries with page metadata; publication review ${legalPagesAreComplete ? 'complete' : 'pending'}.`)
