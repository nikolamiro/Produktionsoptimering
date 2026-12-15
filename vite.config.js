import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Bara importerade, optimerade bilder ingår i leveransen.
  publicDir: false,
  plugins: [react()],
  build: {
    outDir: 'dist',
    minify: true,
    cssMinify: true,
    cssCodeSplit: true,
    assetsInlineLimit: 0,
    manifest: true,
  },
})
