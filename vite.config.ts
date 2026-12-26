import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'separate-studio-dev',
      configureServer(server) {
        // The website's Vite root contains the private sibling entry and output.
        server.middlewares.use((request, response, next) => {
          let path: string
          try {
            path = decodeURIComponent((request.url ?? '').split('?')[0]).replaceAll('\\', '/')
          } catch {
            response.writeHead(400).end()
            return
          }
          if (/(?:^|\/)(?:dist-)?studio(?:\/|$)/i.test(path)) {
            response.writeHead(404).end()
            return
          }
          next()
        })
      },
    },
  ],
})
