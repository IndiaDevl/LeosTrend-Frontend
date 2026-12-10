/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const isNetlifyBuild = process.env.NETLIFY === 'true'

export default defineConfig({
  plugins: [react()],
  build: {
    // BUILD_OUT_DIR lets you build somewhere else (e.g. for testing) without touching ../backend/dist
    outDir: process.env.BUILD_OUT_DIR || (isNetlifyBuild ? 'dist' : '../backend/dist'),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:1000',
        changeOrigin: true,
      }
    }
  }
})
