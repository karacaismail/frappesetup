import { defineConfig, devices } from '@playwright/test';

// Üretim çıktısına (astro build → astro preview) karşı çalışır; base '/frappesetup/'.
// `--ignore-lock`: Astro 7 preview kilit dosyası tutar; test sunucusu ondan bağımsız ön planda çalışır.
// PW_PORT: aynı makinede başka bir preview sunucusu (ör. ikinci çalışma ağacı) 4329'u tutuyorsa.
// Ağır test kilidi (AJA-1807). Yerelde Playwright yalnız scripts/agir-test içinden koşar.
// GITHUB_ACTIONS=true iken kilit gerekmez. CI değişkeni tek başına kilidi atlatmaz.
const CI_KOSUSU = process.env.GITHUB_ACTIONS === 'true';
if (!CI_KOSUSU && !process.env.AGIR_TEST_YER) {
  throw new Error(
    'Playwright yerelde doğrudan koşmaz. Test kilitle koşmalıdır.\n'
    + 'Bu komutu kullanın: npm run test:e2e',
  );
}

const PORT = process.env.PW_PORT ? Number(process.env.PW_PORT) : 4329;
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error(`Geçersiz PW_PORT: ${process.env.PW_PORT}`);
export const BASE_URL = `http://127.0.0.1:${PORT}/frappesetup/`;

export default defineConfig({
  testDir: './tests',
  // Node's unit/build tests have their own npm commands and must not run on import.
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  // Yerelde en çok 4 işçi açılır. CI'da Playwright varsayılanı kalır.
  workers: CI_KOSUSU ? undefined : 4,
  // CI'da parçalı koşu (PW_BLOB=1): her parça blob raporu yazar, toplayıcı iş tek HTML rapora birleştirir.
  reporter: process.env.CI
    ? [['list'], ['github'], process.env.PW_BLOB ? ['blob'] : ['html', { open: 'never' }]]
    : [['list']],
  timeout: 45_000,
  expect: {
    timeout: 10_000,
    // Görsel referanslar yalnız Linux CI'da üretilir ve karşılaştırılır (tests/visual.spec.ts).
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `npm run preview -- --ignore-lock --host 127.0.0.1 --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // Dokunma profili (emülasyon): yalnız @touch etiketli senaryolar.
    { name: 'iphone-13', use: { ...devices['iPhone 13'] }, grep: /@touch/ },
  ],
});
