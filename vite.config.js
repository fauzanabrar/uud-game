import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  build: {
    // Three.js inti berukuran ~650 kB; naikkan batas peringatan agar laporan build tetap bersih
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three-vendor';
          }
          if (id.includes('/src/data/') || id.includes('\\src\\data\\')) {
            return 'uud-data';
          }
          if (id.includes('/src/world/') || id.includes('\\src\\world\\')) {
            return 'world-3d';
          }
        }
      }
    }
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Istana Memori UUD 1945 (3D)',
        short_name: 'Istana UUD',
        description: 'Game 3D Memory Palace untuk menghafal UUD NRI 1945 dan latihan TWK CPNS',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        theme_color: '#e6e4de',
        background_color: '#e6e4de',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: ['**/*.pdf'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/docs\/.*\.pdf$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'uud-official-docs',
              expiration: {
                maxEntries: 2
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ]
});
