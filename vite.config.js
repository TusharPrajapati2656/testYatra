import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Backend API (Next.js travel_backend)
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
      // Gozo Cab API — proxied to avoid CORS (browser cannot call external DDNS directly)
      '/gozo-proxy': {
        target: 'http://gozotech2.ddns.net:5192',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/gozo-proxy/, ''),
        configure: (proxy, _options) => {
          proxy.on('error', (err, req, _res) => {
            console.error('[Proxy Error]', err.message, 'on', req.url);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('[Proxy Request]', req.method, req.url, '-> target:', proxyReq.path);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('[Proxy Response]', proxyRes.statusCode, 'from', req.url);
          });
        },
      },
    },
  },
})

