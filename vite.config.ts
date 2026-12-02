import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const srcDir = fileURLToPath(new URL('./src', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      assets: resolve(srcDir, 'assets'),
      components: resolve(srcDir, 'components'),
      enums: resolve(srcDir, 'enums'),
      helpers: resolve(srcDir, 'helpers'),
      models: resolve(srcDir, 'models'),
      pages: resolve(srcDir, 'pages'),
      'app-state': resolve(srcDir, 'redux'),
      types: resolve(srcDir, 'types'),
    },
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
})
