import '@nestjs/common'
import '@nestjs/core'
import 'reflect-metadata'

delete process.env.RESEND_API_KEY

Object.assign(process.env, {
  NODE_ENV: 'test',
  PORT: '4100',
  WEB_URL: 'http://localhost:3100',
  ADMIN_URL: 'http://localhost:5200',
  DATABASE_URL: 'postgresql://swoosh:swoosh@127.0.0.1:5434/swoosh',
  LOG_LEVEL: 'silent',
  TRUST_PROXY: '0',
  TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
})
