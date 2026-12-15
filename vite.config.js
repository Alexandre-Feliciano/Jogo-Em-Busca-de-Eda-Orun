import { defineConfig } from 'vite';

// base './' permite publicar a pasta "dist" direto no itch.io ou GitHub Pages.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1500 },
});
