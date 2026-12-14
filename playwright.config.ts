import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './pruebas/e2e',
  use: { baseURL: 'http://localhost:5211', headless: true, trace: 'retain-on-failure' },
  projects: [
    { name: '360x800', use: { viewport: { width: 360, height: 800 } } },
    { name: '390x844', use: { viewport: { width: 390, height: 844 } } },
    { name: '768x1024', use: { viewport: { width: 768, height: 1024 } } },
    { name: '1024x768', use: { viewport: { width: 1024, height: 768 } } },
    { name: '1440x900', use: { viewport: { width: 1440, height: 900 } } },
    { name: '1920x1080', use: { viewport: { width: 1920, height: 1080 } } },
  ],
  reporter: [['line'], ['json', { outputFile: 'pruebas/e2e-resultados.json' }]],
})
