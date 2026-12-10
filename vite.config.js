/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as seo from './src/seo/content.js'

// Writes the SEO copy (titles, collections, FAQ...) to dist/seo-data.json.
// The Express server reads it to render <head> tags, JSON-LD and the
// crawlable HTML snapshot on the first request: one source of truth.
function seoDataPlugin() {
  return {
    name: 'leostrend-seo-data',
    apply: 'build',
    generateBundle() {
      const data = {
        SITE_URL: seo.SITE_URL,
        BRAND_NAME: seo.BRAND_NAME,
        DEFAULT_TITLE: seo.DEFAULT_TITLE,
        DEFAULT_DESCRIPTION: seo.DEFAULT_DESCRIPTION,
        DEFAULT_OG_IMAGE: seo.DEFAULT_OG_IMAGE,
        LOGO_URL: seo.LOGO_URL,
        COLLECTIONS: seo.COLLECTIONS,
        LEGACY_COLLECTION_KEYS: seo.LEGACY_COLLECTION_KEYS,
        STATIC_PAGES: seo.STATIC_PAGES,
        PRIVATE_PAGES: seo.PRIVATE_PAGES,
        HOME_FAQ: seo.HOME_FAQ,
        BLOG_POSTS: seo.BLOG_POSTS,
        BLOG_PAGE: seo.BLOG_PAGE,
      }
      this.emitFile({ type: 'asset', fileName: 'seo-data.json', source: JSON.stringify(data, null, 2) })
    },
  }
}

const isNetlifyBuild = process.env.NETLIFY === 'true'

export default defineConfig({
  plugins: [react(), seoDataPlugin()],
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
