import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      srcDir: 'src',
      filename: 'sw.js',
      strategies: 'injectManifest',
      registerType: 'autoUpdate',
      workbox: {
        // Estrategia de caché: los archivos estáticos se sirven desde cache con fallback a red
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MB
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          // Excluye rutas de API del backend (no se cachean en el SW)
          /^\/prices/,
          /^\/api/,
          /^\/history/,
        ],
        runtimeCaching: [
          {
            // Caché de respuestas del API de precios (red primero, cache de respaldo)
            urlPattern: /^\/prices/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'prices-api-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24, // 24 h
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            // Caché de respuestas de auth
            urlPattern: /^\/api/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'auth-api-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 15, // 15 min
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            // Caché de imágenes y fuentes de terceros
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff2?)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'assets-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 días
              },
            },
          },
        ],
      },
      includeAssets: [
        '/RecordLogo.jpg',
        '/favicon.ico',
        '/favicon-32x32.png',
        '/favicon-16x16.png',
        '/icons/apple-touch-icon.png',
      ],
      manifest: {
        name: 'RECORD - Cambios de divisas',
        short_name: 'RECORD',
        description: 'Tipos de cambio de divisas en tiempo real y calculadora con márgenes personalizables.',
        lang: 'es',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#0A0F1E',
        theme_color: '#0A1635',
        categories: ['finance', 'utilities', 'business'],
        icons: [
          {
            src: '/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'Calculadora',
            short_name: 'Calcular',
            url: '/calculator',
            description: 'Abre el calculador de tasas con márgenes.',
            icons: [
              {
                src: '/icons/icon-192x192.png',
                sizes: '192x192',
                type: 'image/png',
              },
            ],
          },
        ],
      },
      devOptions: {
        enabled: true, // Permite probar el PWA en modo desarrollo
        type: 'module',
      },
    }),
  ],
})
