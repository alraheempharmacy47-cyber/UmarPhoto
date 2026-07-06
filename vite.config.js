import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for UMER ENTERPRISES portal.
// Build output goes to /dist, which Netlify publishes.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
  },
});
