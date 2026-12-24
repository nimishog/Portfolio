import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:4327', trace: 'on-first-retry' },
  webServer: {
    command: 'npm run build && node tests/serve.mjs',
    url: 'http://127.0.0.1:4327',
    env: { CONTACT_EMAIL: 'test@example.com' }, // tests never use the real address
  },
});
