import { defineConfig, devices } from '@playwright/test';

// Porta e trava próprias: não disputa com o `npm run preview` de quem está desenvolvendo.
const PORT = 4174;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // Testa o build de produção (gerado antes por `npm run build`).
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort --bypass-lock`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
});
