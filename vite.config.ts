import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// base './' keeps every asset path relative, so the build runs at a domain root or in any subdirectory.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { copyPublicDir: !process.env.NO_PUBLIC, target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
