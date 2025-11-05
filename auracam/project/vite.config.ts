import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Use HTTP for development - we'll handle mobile camera differently
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
