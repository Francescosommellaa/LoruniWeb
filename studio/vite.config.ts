import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { markVariants } from './marks.ts'

const shared = resolve(import.meta.dirname, '../public')
const headers = readFileSync(resolve(import.meta.dirname, '_headers'), 'utf8')

// The public directory resolves the HTML references, but only selected files ship.
export default defineConfig({
  // All Studio assets are public, including the generated JS.
  envDir: false,
  envPrefix: [],
  appType: 'mpa',
  publicDir: shared,
  build: {
    outDir: '../dist-studio', emptyOutDir: true, copyPublicDir: false,
    // Pages can serve adjacent deployments during rollout. Both must resolve
    // the same two entry URLs. Studio sends private, no-store on every response.
    rolldownOptions: {
      output: {
        entryFileNames: 'assets/[name]-studio.js',
        assetFileNames: asset => asset.names.includes('index.css')
          ? 'assets/index-studio.css'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
  preview: {
    headers: Object.fromEntries(headers.trim().split('\n').slice(1).map(line => {
      const separator = line.indexOf(':')
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()]
    })),
  },
  plugins: [
    react(),
    {
      name: 'studio-shared-assets',
      // The bundled module replaces the original script tag and drops blocking.
      transformIndexHtml(html) {
        return html.replace('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin')
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: '_headers', source: headers })
        for (const fileName of [
          'design-system.css', 'favicon.ico', 'favicon-dark.ico',
          ...markVariants.flatMap(variant => ['ink', 'paper'].map(tone => `brand/${variant}-${tone}.svg`)),
          'fonts/fonts.css', 'fonts/Arimo-VariableFont_wght.ttf', 'fonts/Arimo-Italic-VariableFont_wght.ttf',
          'fonts/InstrumentSerif-Regular.ttf', 'fonts/InstrumentSerif-Italic.ttf',
          'fonts/Arimo-OFL.txt', 'fonts/InstrumentSerif-OFL.txt',
        ]) {
          this.emitFile({ type: 'asset', fileName, source: readFileSync(resolve(shared, fileName)) })
        }
      },
    },
  ],
})
