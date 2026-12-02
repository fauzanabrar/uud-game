import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Istana Memori UUD 1945 (3D)',
        short_name: 'Istana UUD',
        description: 'Game 3D Memory Palace untuk menghafal UUD NRI 1945 dan latihan TWK CPNS',
        display: 'standalone',
        orientation: 'portrait',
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
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
      }
    })
  ]
});
