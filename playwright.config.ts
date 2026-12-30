import { defineConfig } from '@playwright/test';
// Uses the installed Chrome (it has the H.264 decoder the walk films need), so no browser download is required.
export default defineConfig({
  testDir: 'tests/e2e', timeout: 45_000, fullyParallel: true, workers: 3, reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173/', channel: 'chrome', actionTimeout: 12_000, trace: 'retain-on-failure' },
  webServer: [{ command: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort', url: 'http://127.0.0.1:4173/', reuseExistingServer: true }, { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:4174/', reuseExistingServer: true }],
});
