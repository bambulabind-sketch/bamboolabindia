import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./frontend/src', import.meta.url)) },
  },
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    environment: 'jsdom',
    include: ['frontend/tests/components/**/*.test.tsx'],
    setupFiles: ['frontend/tests/setup.ts'],
    clearMocks: true,
  },
});
