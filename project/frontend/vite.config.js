import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const isDev = process.env.NODE_ENV !== 'production'

let plugins = [react()]

if (!isDev) {
  const { VitePWA } = await import('vite-plugin-pwa')
  plugins.push(VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['favicon.ico'],
    manifest: {
      name: 'FinanceOS',
      short_name: 'FinanceOS',
      description: 'Intelligent Finance Management',
      theme_color: '#0D1117',
      background_color: '#0D1117',
      display: 'standalone',
      scope: '/',
      start_url: '/login',
      icons: [
        { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      runtimeCaching: [
        {
          urlPattern: /^\/api\/(analytics|dashboard)/,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'api-cache',
            expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 },
          },
        },
      ],
    },
  }))
}

export default defineConfig({
  plugins,
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
