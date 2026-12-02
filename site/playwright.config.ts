import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321/nok-gamedev-log/' },
  webServer: {
    // build is done by scripts/e2e.mjs per fixture; one preview at a time on 4321
    command: 'npm run preview -- --port 4321',
    url: 'http://localhost:4321/nok-gamedev-log/',
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
});
