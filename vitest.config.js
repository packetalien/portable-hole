import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/renderer/test/setup-tests.js'],
    include: ['src/**/*.test.{js,jsx}'],
    exclude: ['node_modules', 'dist', 'dist-renderer', 'e2e'],
  },
});
