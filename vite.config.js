import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/yogai/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/favicon.svg'],
      manifest: {
        name: 'YogAI - AI Yoga Coach',
        short_name: 'YogAI',
        description: 'Your personal AI yoga teacher with real-time pose detection, personalized plans, voice coaching and progress tracking.',
        theme_color: '#7c3aed',
        background_color: '#0a0a13',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/yogai/',
        scope: '/yogai/',
        categories: ['health', 'fitness', 'lifestyle'],
        lang: 'en',
        icons: [
          {
            src: '/yogai/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/yogai/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/yogai/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cdn-cache',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 30 }
            }
          },
          {
            urlPattern: /^https:\/\/storage\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mediapipe-models',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }
            }
          }
        ]
      }
    })
  ],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'framer-motion', 'i18next', 'react-i18next', 'localforage'],
          charts: ['chart.js', 'react-chartjs-2'],
          vision: ['@mediapipe/tasks-vision'],
          icons: ['lucide-react']
        }
      }
    }
  }
})
