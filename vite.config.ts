/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages sirve el proyecto bajo /<repositorio>/.
// El workflow pasa BASE_PATH con el nombre real del repositorio;
// por defecto se usa /dentalverse-3d/.
const base = process.env.BASE_PATH ?? '/dentalverse-3d/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
