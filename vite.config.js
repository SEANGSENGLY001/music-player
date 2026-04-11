import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Automatically claim new SW and reload — no manual "clear cache" needed
      registerType: 'autoUpdate',
      // Precache all build output
      includeAssets: ['**/*'],
      workbox: {
        // Cache all JS/CSS/HTML — Workbox will bust the cache automatically
        // when the build hash changes (new deployment)
        globPatterns: ['**/*.{js,css,html,ico,svg,png,woff2}'],
        // Skip waiting + claim clients so the new SW activates immediately
        skipWaiting: true,
        clientsClaim: true,
        // Don't cache Supabase API or YouTube calls
        navigateFallbackDenylist: [/^\/api/, /supabase/, /youtube/],
      },
      manifest: {
        name: 'Collection – Music Player',
        short_name: 'Collection',
        description: 'Your personal YouTube music library',
        theme_color: '#0c0c0c',
        background_color: '#0c0c0c',
        display: 'standalone',
        orientation: 'any',
        launch_handler: { client_mode: 'navigate-existing' },
        // iOS PWA audio background support
        appleWebAppCapable: true,
        appleWebAppStatusBarStyle: 'black-translucent',
        // SVG for modern browsers, PNG icons needed for iOS (generate at https://realfavicongenerator.net/)
        icons: [
          { src: '/music-note.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
  build: {
    minify: mode === 'production' ? 'terser' : false,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
}))
