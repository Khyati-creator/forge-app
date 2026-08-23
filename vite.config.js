import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Exposes server to local network (0.0.0.0)
    port: 3000,
    open: false,
    allowedHosts: true // Allows localtunnel, ngrok, and Cloudflare tunnel hosts
  }
});
