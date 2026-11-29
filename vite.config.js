import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Three HTML pages, one app: wrap.html only differs in its title and share-preview tags, and is
// served for /<year>; owner.html is the noindex shell for /owner (vercel.json). All load the
// same main.jsx, which picks home, wrap or the owner sign-in by path.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        wrap: resolve(import.meta.dirname, 'wrap.html'),
        owner: resolve(import.meta.dirname, 'owner.html'),
      },
    },
  },
})
