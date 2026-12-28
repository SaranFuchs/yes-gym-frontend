import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import {pwaPlugin} from './scripts/pwa-worker.js'
export default defineConfig({
  plugins: [react(),pwaPlugin()],
  preview: {host:'localhost',port:5173,strictPort:true,proxy:{'/api/v1':{target:'http://localhost:3000',changeOrigin:false}}},
  server: { host: 'localhost', port: 5173, strictPort: true, proxy: {
    '/api/v1': { target: 'http://localhost:3000', changeOrigin: false },
  } },
})
