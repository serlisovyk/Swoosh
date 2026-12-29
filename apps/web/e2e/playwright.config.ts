import { defineConfig, devices } from '@playwright/test'
import { PANEL_PORT, PANEL_URL } from './support/panel.constants'

const API_PORT = '4110'
const WEB_PORT = '3110'
const STAND_IN_PORT = '4120'
const API_URL = `http://localhost:${API_PORT}`
const WEB_URL = `http://localhost:${WEB_PORT}`
const STAND_IN_URL = `http://localhost:${STAND_IN_PORT}`
const WEB_SERVER_SECRET = 'a-secret-of-the-browser-tests'
const STRIPE_WEBHOOK_SECRET = 'whsec_of_the_browser_tests'
const BUILD_TIMEOUT_MS = 300_000
const LIGHTHOUSE_TIMEOUT_MS = 600_000

delete process.env.TELEGRAM_BOT_TOKEN
delete process.env.TELEGRAM_CHAT_ID

export default defineConfig({
  testDir: '.',
  testMatch: '*.e2e.spec.ts',
  outputDir: '../test-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: '../playwright-report', open: 'never' }],
  ],
  workers: 1,
  retries: 0,
  use: {
    baseURL: WEB_URL,
    contextOptions: { reducedMotion: 'reduce' },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    {
      name: 'lighthouse',
      testMatch: '*.lighthouse.spec.ts',
      timeout: LIGHTHOUSE_TIMEOUT_MS,
    },
  ],
  webServer: [
    {
      command: 'node support/stripe-stand-in.ts',
      url: `${STAND_IN_URL}/v1/refunds`,
      env: { STAND_IN_PORT, API_URL, STRIPE_WEBHOOK_SECRET },
    },
    {
      command:
        'pnpm -w exec turbo run build --filter=@swoosh/api && node dist/scripts/test-data/create-test-data.js && node dist/main.js',
      cwd: '../../api',
      url: `${API_URL}/health`,
      env: {
        NODE_ENV: 'test',
        PORT: API_PORT,
        WEB_URL,
        ADMIN_URL: PANEL_URL,
        DATABASE_URL: 'postgresql://swoosh:swoosh@127.0.0.1:5434/swoosh_e2e',
        LOG_LEVEL: 'error',
        TRUST_PROXY: '1',
        WEB_SERVER_SECRET,
        STRIPE_SECRET_KEY: 'sk_test_of_the_browser_tests',
        STRIPE_WEBHOOK_SECRET,
        STRIPE_API_URL: STAND_IN_URL,
        TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
        MANAGER_EMAIL: 'manager@example.com',
        RESEND_API_KEY: 're_not_a_real_key',
        RESEND_BASE_URL: 'http://127.0.0.1:1',
        EMAIL_FROM: 'shop@example.com',
        S3_ENDPOINT: 'http://127.0.0.1:8334',
        S3_REGION: 'us-east-1',
        S3_BUCKET: 'swoosh-test',
        S3_PRIVATE_BUCKET: 'swoosh-private-test',
        S3_ACCESS_KEY_ID: 'swoosh',
        S3_SECRET_ACCESS_KEY: 'swoosh-secret',
        S3_PUBLIC_URL: 'http://127.0.0.1:8334/swoosh-test',
        DEMO_PASSWORD: 'a-password-of-the-browser-tests',
      },
      timeout: BUILD_TIMEOUT_MS,
    },
    {
      command: `pnpm -w exec turbo run build --filter=@swoosh/web --force && pnpm exec next start --port ${WEB_PORT}`,
      cwd: '..',
      url: WEB_URL,
      env: {
        NEXT_PUBLIC_API_URL: API_URL,
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
        API_URL,
        WEB_SERVER_SECRET,
        WEB_URL,
      },
      timeout: BUILD_TIMEOUT_MS,
    },
    {
      command: `pnpm -w exec turbo run build --filter=@swoosh/admin && pnpm exec vite preview --port ${PANEL_PORT}`,
      cwd: '../../admin',
      url: PANEL_URL,
      env: {
        VITE_API_URL: API_URL,
        VITE_WEB_URL: WEB_URL,
        VITE_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
      },
      timeout: BUILD_TIMEOUT_MS,
    },
  ],
})
