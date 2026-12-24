import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths: works at the site root (Vercel) and under a sub-path (GitHub Pages).
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    // Floors/activities/copy self-register via import.meta.glob. Vitest's persistent transform
    // cache would freeze the glob's file list, so a newly added floor would not be found by tests
    // until the cache is cleared. Keep this off.
    fsModuleCache: false,
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'scripts/**/*.test.ts'],
  },
});