import { describe, expect, test } from '@jest/globals'
import { validateEnv } from '@/common/config'

const VALID_ENV = {
  NODE_ENV: 'development',
  PORT: '4100',
  WEB_URL: 'http://localhost:3100',
  ADMIN_URL: 'http://localhost:5200',
  DATABASE_URL: 'postgresql://swoosh:swoosh@localhost:5433/swoosh',
  LOG_LEVEL: 'log',
  TURNSTILE_SECRET_KEY: 'a-secret',
  MANAGER_EMAIL: 'manager@example.com',
  S3_REGION: 'auto',
  S3_BUCKET: 'swoosh',
  S3_PRIVATE_BUCKET: 'swoosh-private',
  S3_ACCESS_KEY_ID: 'a-key',
  S3_SECRET_ACCESS_KEY: 'a-secret-key',
  S3_PUBLIC_URL: 'https://files.example.com',
}

const TELEGRAM_VARIABLES = {
  TELEGRAM_BOT_TOKEN: '1:a-token',
  TELEGRAM_CHAT_ID: '-100123',
}

describe('validateEnv', () => {
  test('turns a full environment into typed values', () => {
    expect(validateEnv(VALID_ENV)).toEqual({
      app: {
        port: 4100,
        isProduction: false,
        webUrl: 'http://localhost:3100',
        adminUrl: 'http://localhost:5200',
        isDevelopment: true,
        logLevel: 'log',
        trustedProxies: 0,
      },
      database: { url: VALID_ENV.DATABASE_URL },
      captcha: { secretKey: 'a-secret' },
      throttler: {},
      email: { managerEmail: 'manager@example.com' },
      storage: {
        region: 'auto',
        bucket: 'swoosh',
        privateBucket: 'swoosh-private',
        accessKeyId: 'a-key',
        secretAccessKey: 'a-secret-key',
        publicUrl: 'https://files.example.com',
      },
    })
  })

  test('recognizes production', () => {
    const env = validateEnv({
      ...VALID_ENV,
      NODE_ENV: 'production',
      RESEND_API_KEY: 're_key',
      EMAIL_FROM: 'shop@example.com',
      STRIPE_SECRET_KEY: 'sk_test_fake',
      STRIPE_WEBHOOK_SECRET: 'whsec_fake',
    })

    expect(env.app.isProduction).toBe(true)
  })

  test.each(['silent', 'fatal', 'error', 'warn', 'log', 'debug', 'verbose'])(
    'accepts the log level "%s"',
    (level) => {
      const env = validateEnv({ ...VALID_ENV, LOG_LEVEL: level })

      expect(env.app.logLevel).toBe(level)
    },
  )

  test.each(['', 'info', 'WARN'])('rejects the log level "%s"', (level) => {
    expect(() => validateEnv({ ...VALID_ENV, LOG_LEVEL: level })).toThrow(
      'LOG_LEVEL: ',
    )
  })

  test.each(Object.keys(VALID_ENV))('names a missing %s', (name) => {
    expect(() => validateEnv({ ...VALID_ENV, [name]: undefined })).toThrow(
      `${name}: `,
    )
  })

  test('lists all mistakes at once', () => {
    const env = { ...VALID_ENV, PORT: '', WEB_URL: '' }

    expect(() => validateEnv(env)).toThrow(/PORT: [\s\S]*WEB_URL: /)
  })

  test('does not print a wrong value', () => {
    const url = 'http://user:top-secret@shop.0x1'
    const env = { ...VALID_ENV, WEB_URL: url, PORT: 'top-secret' }

    expect(() => validateEnv(env)).toThrow(
      /^(?![\s\S]*top-secret)[\s\S]*PORT: [\s\S]*WEB_URL: /,
    )
  })

  test.each(['', ' ', '0', '65536', '4100.5', '0x10', 'port'])(
    'rejects the port "%s"',
    (port) => {
      expect(() => validateEnv({ ...VALID_ENV, PORT: port })).toThrow('PORT: ')
    },
  )

  test.each(['', 'localhost:3100', 'ftp://localhost', 'http://'])(
    'rejects the address "%s"',
    (url) => {
      expect(() => validateEnv({ ...VALID_ENV, WEB_URL: url })).toThrow(
        'WEB_URL: ',
      )
    },
  )

  test.each([
    '',
    'localhost:5433/swoosh',
    'mysql://localhost/swoosh',
    'http://localhost:5433',
  ])('rejects the database address "%s"', (url) => {
    expect(() => validateEnv({ ...VALID_ENV, DATABASE_URL: url })).toThrow(
      'DATABASE_URL: ',
    )
  })

  test('counts the proxies before the API', () => {
    const env = validateEnv({ ...VALID_ENV, TRUST_PROXY: '2' })

    expect(env.app.trustedProxies).toBe(2)
  })

  test.each(['', 'true', '-1', '1.5', 'loopback'])(
    'rejects the number of proxies "%s"',
    (value) => {
      expect(() => validateEnv({ ...VALID_ENV, TRUST_PROXY: value })).toThrow(
        'TRUST_PROXY: ',
      )
    },
  )

  test('keeps the secret of the server of the storefront', () => {
    const env = validateEnv({ ...VALID_ENV, WEB_SERVER_SECRET: 'a-web-secret' })

    expect(env.throttler).toEqual({ webServerSecret: 'a-web-secret' })
  })

  test('rejects an empty secret of the server of the storefront', () => {
    const env = { ...VALID_ENV, WEB_SERVER_SECRET: '' }

    expect(() => validateEnv(env)).toThrow(
      'WEB_SERVER_SECRET: must not be empty',
    )
  })

  test('rejects an empty secret key of the captcha', () => {
    const env = { ...VALID_ENV, TURNSTILE_SECRET_KEY: '' }

    expect(() => validateEnv(env)).toThrow('TURNSTILE_SECRET_KEY: ')
  })

  test('sends through Resend with a key and a sender', () => {
    const env = validateEnv({
      ...VALID_ENV,
      RESEND_API_KEY: 're_key',
      EMAIL_FROM: 'Swoosh Store <shop@example.com>',
    })

    expect(env.email.resend).toEqual({
      apiKey: 're_key',
      from: 'Swoosh Store <shop@example.com>',
    })
  })

  test.each(['RESEND_API_KEY', 'EMAIL_FROM'])(
    'does not start production without %s',
    (name) => {
      const env = {
        ...VALID_ENV,
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_key',
        EMAIL_FROM: 'shop@example.com',
        [name]: undefined,
      }

      expect(() => validateEnv(env)).toThrow(`${name}: `)
    },
  )

  test('wants a sender for a key in development too', () => {
    const env = { ...VALID_ENV, RESEND_API_KEY: 're_key' }

    expect(() => validateEnv(env)).toThrow('EMAIL_FROM: ')
  })

  test('rejects an empty API key', () => {
    const env = { ...VALID_ENV, RESEND_API_KEY: '' }

    expect(() => validateEnv(env)).toThrow('RESEND_API_KEY: ')
  })

  test('accepts the short protocol of a database address', () => {
    const url = 'postgres://swoosh:swoosh@db/swoosh'
    const env = validateEnv({ ...VALID_ENV, DATABASE_URL: url })

    expect(env.database.url).toBe(url)
  })

  test('does not print the password of a wrong database address', () => {
    const url = 'mysql://swoosh:top-secret@localhost/swoosh'
    const env = { ...VALID_ENV, DATABASE_URL: url }

    expect(() => validateEnv(env)).toThrow(
      /^(?![\s\S]*top-secret)[\s\S]*DATABASE_URL: /,
    )
  })

  test.each([
    '',
    'manager',
    'Manager <manager@example.com>',
    'first@example.com, second@example.com',
  ])('rejects the address of the manager "%s"', (address) => {
    const env = { ...VALID_ENV, MANAGER_EMAIL: address }

    expect(() => validateEnv(env)).toThrow('MANAGER_EMAIL: ')
  })

  test('keeps only the origin of the storage endpoint', () => {
    const env = validateEnv({
      ...VALID_ENV,
      S3_ENDPOINT: 'http://127.0.0.1:8334/',
    })

    expect(env.storage.endpoint).toBe('http://127.0.0.1:8334')
  })

  test.each(['', 'localhost:8334', 'ftp://storage'])(
    'rejects the storage endpoint "%s"',
    (url) => {
      expect(() => validateEnv({ ...VALID_ENV, S3_ENDPOINT: url })).toThrow(
        'S3_ENDPOINT: ',
      )
    },
  )

  test('keeps the path of the public address of the files', () => {
    const env = validateEnv({
      ...VALID_ENV,
      S3_PUBLIC_URL: 'http://127.0.0.1:8334/swoosh/',
    })

    expect(env.storage.publicUrl).toBe('http://127.0.0.1:8334/swoosh')
  })

  test.each(['', 'files.example.com', 'ftp://files'])(
    'rejects the public address of the files "%s"',
    (url) => {
      expect(() => validateEnv({ ...VALID_ENV, S3_PUBLIC_URL: url })).toThrow(
        'S3_PUBLIC_URL: ',
      )
    },
  )

  test('refuses one bucket for the private files and the public ones', () => {
    const env = { ...VALID_ENV, S3_PRIVATE_BUCKET: VALID_ENV.S3_BUCKET }

    expect(() => validateEnv(env)).toThrow('S3_PRIVATE_BUCKET: ')
  })

  test('keeps only the origin of an address', () => {
    const env = validateEnv({ ...VALID_ENV, WEB_URL: 'https://Swoosh.shop/' })

    expect(env.app.webUrl).toBe('https://swoosh.shop')
  })

  const STRIPE_KEYS = {
    STRIPE_SECRET_KEY: 'sk_test_fake',
    STRIPE_WEBHOOK_SECRET: 'whsec_fake',
  }

  test('takes the keys of the test mode of Stripe', () => {
    const env = validateEnv({ ...VALID_ENV, ...STRIPE_KEYS })

    expect(env.payments).toEqual({
      secretKey: 'sk_test_fake',
      webhookSecret: 'whsec_fake',
    })
  })

  test('takes a restricted key of the test mode', () => {
    const env = validateEnv({
      ...VALID_ENV,
      ...STRIPE_KEYS,
      STRIPE_SECRET_KEY: 'rk_test_fake',
    })

    expect(env.payments?.secretKey).toBe('rk_test_fake')
  })

  test.each(['sk_live_fake', 'rk_live_fake', 'pk_test_fake', 'sk_test_', ''])(
    'refuses the secret key "%s" without printing it',
    (key) => {
      const env = { ...VALID_ENV, ...STRIPE_KEYS, STRIPE_SECRET_KEY: key }

      expect(() => validateEnv(env)).toThrow('STRIPE_SECRET_KEY: ')

      expect(() => validateEnv(env)).not.toThrow(/fake/)
    },
  )

  test('refuses a secret of another kind for the webhook', () => {
    const env = {
      ...VALID_ENV,
      ...STRIPE_KEYS,
      STRIPE_WEBHOOK_SECRET: 'sk_test_fake',
    }

    expect(() => validateEnv(env)).toThrow('STRIPE_WEBHOOK_SECRET: ')
  })

  test.each(['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'])(
    'wants both keys of Stripe, not only one without %s',
    (name) => {
      const env = { ...VALID_ENV, ...STRIPE_KEYS, [name]: undefined }

      expect(() => validateEnv(env)).toThrow(`${name}: `)
    },
  )

  test('wants the keys of Stripe in production', () => {
    const env = {
      ...VALID_ENV,
      NODE_ENV: 'production',
      RESEND_API_KEY: 're_key',
      EMAIL_FROM: 'shop@example.com',
    }

    expect(() => validateEnv(env)).toThrow(
      /STRIPE_SECRET_KEY: [\s\S]*STRIPE_WEBHOOK_SECRET: /,
    )
  })

  test('writes to Telegram with a token and a chat', () => {
    const env = validateEnv({ ...VALID_ENV, ...TELEGRAM_VARIABLES })

    expect(env.telegram).toEqual({ botToken: '1:a-token', chatId: '-100123' })
  })

  test.each(['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'])(
    'names a missing %s next to the other one, without its value',
    (name) => {
      const env = { ...VALID_ENV, ...TELEGRAM_VARIABLES, [name]: undefined }

      expect(() => validateEnv(env)).toThrow(`${name}: must not be empty`)
      expect(() => validateEnv(env)).not.toThrow(/a-token|-100123/)
    },
  )

  test.each(['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'])(
    'rejects an empty %s',
    (name) => {
      const env = { ...VALID_ENV, ...TELEGRAM_VARIABLES, [name]: '' }

      expect(() => validateEnv(env)).toThrow(`${name}: `)
    },
  )
})
