import { readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import type { AppEnv, EmailConfig } from '@/common/config'
import { JobsService, type JobDefinition } from '@/common/jobs'
import { EmailService } from '../email.service'
import { EMAIL_FILES_DIRECTORY } from '../email.constants'

const UNUSED_DATABASE_URL = 'postgresql://swoosh:swoosh@127.0.0.1:1/swoosh'

const RESEND = {
  apiKey: 're_not_a_real_key',
  from: 'Swoosh Store <shop@example.com>',
}

const MANAGER_EMAIL = 'manager@example.com'

const CONTACT_REQUEST = {
  name: 'Иван\r\nBcc: victim@example.com',
  email: 'ivan@example.com',
  message: 'Когда будет 42 размер?\r\nTo: victim@example.com',
}

const INDIVIDUAL_ORDER = {
  name: 'Иван',
  phone: '79161234567',
  email: 'ivan@example.com',
  message: 'Ищу Air Max 90',
}

const JOB_ID = '8f14e45f-ceea-467f-9a35-2f5f1c1a6d11'

const RECIPIENT = {
  to: 'olena@example.com',
  name: 'Олена',
  token: 'a-token',
}

interface QueuedEmail {
  definition: JobDefinition
  data: object
}

async function queueEmail(
  config: Partial<EmailConfig>,
  send = (emailService: EmailService) => emailService.sendWelcome(RECIPIENT),
): Promise<QueuedEmail> {
  const configService = new ConfigService<AppEnv, true>({
    app: { webUrl: 'http://localhost:3100' },
    database: { url: UNUSED_DATABASE_URL },
    email: { managerEmail: MANAGER_EMAIL, ...config },
  })
  const jobsService = new JobsService(configService)
  const register = jest.spyOn(jobsService, 'register')
  const add = jest.spyOn(jobsService, 'add').mockResolvedValue()

  await send(new EmailService(configService, jobsService))

  const definition = register.mock.lastCall?.[0]
  const data = add.mock.lastCall?.[1]

  if (!definition || !data) throw new Error('The letter was not queued')

  return { definition, data }
}

describe('EmailService', () => {
  let resend: jest.Mock<typeof fetch>

  beforeEach(() => {
    resend = jest.fn<typeof fetch>()
    jest.spyOn(globalThis, 'fetch').mockImplementation(resend)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('queues the welcome letter', async () => {
    const { data } = await queueEmail({})

    expect(data).toEqual({
      to: 'olena@example.com',
      subject: 'Добро пожаловать в Swoosh Store',
      html: expect.stringContaining(
        'href="http://localhost:3100/confirm-email?token=a-token"',
      ),
      text: expect.stringContaining('Здравствуйте, Олена!'),
    })
  })

  test('queues the letter with a link to a new password', async () => {
    const { data } = await queueEmail({}, (emailService) =>
      emailService.sendPasswordReset({ to: RECIPIENT.to, token: 'a-token' }),
    )

    expect(data).toMatchObject({
      to: 'olena@example.com',
      subject: 'Сброс пароля в Swoosh Store',
      html: expect.stringContaining(
        'href="http://localhost:3100/reset-password?token=a-token"',
      ),
    })
  })

  test('queues a contact request for the manager, to answer its author', async () => {
    const { data } = await queueEmail({}, (emailService) =>
      emailService.sendContactRequest(CONTACT_REQUEST),
    )

    expect(data).toEqual({
      to: MANAGER_EMAIL,
      replyTo: 'ivan@example.com',
      subject: 'Новое обращение в Swoosh Store',
      html: expect.stringContaining('Когда будет 42 размер?'),
      text: expect.stringContaining('Когда будет 42 размер?'),
    })
  })

  test('queues an individual order for the manager, to answer its author', async () => {
    const { data } = await queueEmail({}, (emailService) =>
      emailService.sendIndividualOrder(INDIVIDUAL_ORDER),
    )

    expect(data).toEqual({
      to: MANAGER_EMAIL,
      replyTo: 'ivan@example.com',
      subject: 'Новая заявка на индивидуальный заказ в Swoosh Store',
      html: expect.stringContaining('Ищу Air Max 90'),
      text: expect.stringContaining('79161234567'),
    })
  })

  test('adds no header and no recipient from what was typed', async () => {
    resend.mockImplementation(async () => Response.json({ id: 'an-id' }))

    const { definition, data } = await queueEmail(
      { resend: RESEND },
      (emailService) => emailService.sendContactRequest(CONTACT_REQUEST),
    )

    await definition.handle(data, JOB_ID)

    const [request] = resend.mock.calls.map((call) => new Request(...call))
    const body: unknown = await request?.json()

    expect(body).toEqual({
      from: RESEND.from,
      to: MANAGER_EMAIL,
      reply_to: 'ivan@example.com',
      subject: 'Новое обращение в Swoosh Store',
      html: expect.any(String),
      text: expect.any(String),
    })
  })

  test('writes the letter to files without an API key', async () => {
    const log = jest.spyOn(Logger.prototype, 'log')

    const { definition, data } = await queueEmail({})

    await definition.handle(data, JOB_ID)

    const [message] = log.mock.lastCall ?? []
    const path = String(message).replace('Email written to ', '')
    const textPath = path.replace(/\.html$/, '.txt')

    expect(path).toContain(join(EMAIL_FILES_DIRECTORY, ''))
    expect(await readFile(path, 'utf8')).toContain('Здравствуйте, Олена!')
    expect(await readFile(textPath, 'utf8')).toContain('SWOOSH STORE')
    expect(String(message)).not.toContain('olena')
    expect(resend).not.toHaveBeenCalled()

    await rm(path)
    await rm(textPath)
  })

  test('sends every try of a letter with the same key', async () => {
    resend.mockImplementation(async () => Response.json({ id: 'an-id' }))

    const { definition, data } = await queueEmail({ resend: RESEND })

    await definition.handle(data, JOB_ID)
    await definition.handle(data, JOB_ID)

    const requests = resend.mock.calls.map((call) => new Request(...call))
    const [first, second] = requests

    expect(first?.url).toBe('https://api.resend.com/emails')
    expect(first?.headers.get('Idempotency-Key')).toBe(JOB_ID)
    expect(second?.headers.get('Idempotency-Key')).toBe(JOB_ID)
    expect(await first?.json()).toMatchObject({
      from: RESEND.from,
      to: 'olena@example.com',
      text: expect.stringContaining('Здравствуйте, Олена!'),
    })
  })

  test('gives Resend the reply address of the letter', async () => {
    resend.mockImplementation(async () => Response.json({ id: 'an-id' }))

    const { definition, data } = await queueEmail({ resend: RESEND })

    await definition.handle({ ...data, replyTo: 'ivan@example.com' }, JOB_ID)

    const [request] = resend.mock.calls.map((call) => new Request(...call))

    expect(await request?.json()).toMatchObject({
      to: 'olena@example.com',
      reply_to: 'ivan@example.com',
    })
  })

  test('writes the reply address to the text file of the letter', async () => {
    const { definition, data } = await queueEmail({})

    await definition.handle({ ...data, replyTo: 'ivan@example.com' }, JOB_ID)

    const path = resolve(EMAIL_FILES_DIRECTORY, `${JOB_ID}.html`)
    const textPath = resolve(EMAIL_FILES_DIRECTORY, `${JOB_ID}.txt`)

    expect(await readFile(textPath, 'utf8')).toMatch(
      /^Reply-To: ivan@example\.com\n\nSWOOSH STORE/,
    )

    await rm(path)
    await rm(textPath)
  })

  test('fails the job when Resend refuses, without naming the recipient', async () => {
    resend.mockResolvedValue(
      Response.json(
        {
          name: 'validation_error',
          statusCode: 403,
          message: 'You can not send to olena@example.com',
        },
        { status: 403 },
      ),
    )

    const { definition, data } = await queueEmail({ resend: RESEND })

    await expect(definition.handle(data, JOB_ID)).rejects.toThrow(
      /^Resend did not accept the letter: validation_error, status 403$/,
    )
  })

  test('fails the job when Resend does not answer', async () => {
    resend.mockRejectedValue(new TypeError('fetch failed'))

    const { definition, data } = await queueEmail({ resend: RESEND })

    await expect(definition.handle(data, JOB_ID)).rejects.toThrow(
      'application_error, status none',
    )
  })
})
