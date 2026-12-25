import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { postQuery } from './app.utils'
import { waitForAllJobs } from './jobs.utils'
import { LOGIN } from './account.constants'
import { CAPTCHA_HEADERS } from './captcha.constants'

export async function askAs(
  app: INestApplication,
  cookie: string,
  query: string,
  variables?: object,
): Promise<unknown> {
  const response = await postQuery(app, query, variables, { cookie })

  return response.json()
}

export function readSessionCookie(response: Response): string {
  const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';')

  return cookie
}

export async function registerCustomer(
  app: INestApplication,
  email: string,
  password: string,
): Promise<string> {
  const response = await postQuery(
    app,
    'mutation ($input: NewUserInput!) { register(input: $input) { id } }',
    { input: { email, password } },
    CAPTCHA_HEADERS,
  )

  return readSessionCookie(response)
}

export async function registerAndDropLetter(
  app: INestApplication,
  email: string,
  password: string,
): Promise<string> {
  const database = app.get(DatabaseService)

  const cookie = await registerCustomer(app, email, password)

  await waitForAllJobs(database, 'send-email-confirmation')

  await database.db.$client.query('delete from pgboss.job')
  await database.db.$client.query('delete from one_time_tokens')

  return cookie
}

export function postLogin(
  app: INestApplication,
  email: string,
  password: string,
): Promise<Response> {
  const input = { email, password }

  return postQuery(app, LOGIN, { input }, CAPTCHA_HEADERS)
}
