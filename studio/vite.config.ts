import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: '../static/studio',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1600,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:5055',
      '/fonts': 'http://127.0.0.1:5055',
      '/media': 'http://127.0.0.1:5055',
    },
  },
});
