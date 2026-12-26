import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const shared = resolve(import.meta.dirname, '../public')
const headers = readFileSync(resolve(import.meta.dirname, '_headers'), 'utf8')

// The public directory resolves the HTML references, but only selected files ship.
export default defineConfig({
  // All Studio assets are public, including the generated JS.
  envDir: false,
  envPrefix: [],
  appType: 'mpa',
  publicDir: shared,
  build: { outDir: '../dist-studio', emptyOutDir: true, copyPublicDir: false },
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
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: '_headers', source: headers })
        for (const fileName of [
          'design-system.css', 'favicon.ico', 'favicon-dark.ico',
          ...['wordmark', 'icon', 'full', 'horizontal', 'vertical', 'outline', 'badge']
            .flatMap(variant => ['ink', 'paper'].map(tone => `brand/${variant}-${tone}.svg`)),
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
