import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      // One entry per page. Netlify also serves these without the .html ending.
      input: ['index.html', 'research.html', 'residual-correction.html'],
    },
  },
});
