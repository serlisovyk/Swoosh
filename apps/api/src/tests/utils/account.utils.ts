import type { INestApplication } from '@nestjs/common'
import { postQuery } from './app.utils'

export async function askAs(
  app: INestApplication,
  cookie: string,
  query: string,
  variables?: object,
): Promise<unknown> {
  const response = await postQuery(app, query, variables, { cookie })

  return response.json()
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
    { 'cf-turnstile-token': 'a-token' },
  )

  const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';')

  return cookie
}
