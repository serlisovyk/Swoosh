import '@nestjs/common'
import '@nestjs/core'
import 'reflect-metadata'

const LOCAL_HOSTS = ['127.0.0.1', 'localhost']

const realFetch = globalThis.fetch

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input)

  if (LOCAL_HOSTS.includes(new URL(url).hostname)) return realFetch(input, init)

  const message = `No stand-in for ${url}: tests call no address on the internet`

  console.error(message)

  throw new Error(message)
}

delete process.env.TELEGRAM_BOT_TOKEN
delete process.env.TELEGRAM_CHAT_ID
delete process.env.STRIPE_API_URL

Object.assign(process.env, {
  NODE_ENV: 'test',
  PORT: '4100',
  WEB_URL: 'http://localhost:3100',
  ADMIN_URL: 'http://localhost:5200',
  DATABASE_URL: 'postgresql://swoosh:swoosh@127.0.0.1:5434/swoosh',
  LOG_LEVEL: 'silent',
  TRUST_PROXY: '0',
  WEB_SERVER_SECRET: 'a-secret-of-the-web-server',
  TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
  MANAGER_EMAIL: 'manager@example.com',
  RESEND_API_KEY: 're_not_a_real_key',
  EMAIL_FROM: 'shop@example.com',
  STRIPE_SECRET_KEY: 'sk_test_fake_for_tests',
  STRIPE_WEBHOOK_SECRET: 'whsec_fake_for_tests',
  S3_ENDPOINT: 'http://127.0.0.1:8334',
  S3_REGION: 'us-east-1',
  S3_BUCKET: 'swoosh-test',
  S3_PRIVATE_BUCKET: 'swoosh-private-test',
  S3_ACCESS_KEY_ID: 'swoosh',
  S3_SECRET_ACCESS_KEY: 'swoosh-secret',
  S3_PUBLIC_URL: 'http://127.0.0.1:8334/swoosh-test',
})
