import type { INestApplication } from '@nestjs/common'
import { createApp } from '@/app.factory'

export async function createTestApp(): Promise<INestApplication> {
  const app = await createApp({ logger: false })

  await app.listen(0, '127.0.0.1')

  return app
}

export async function postQuery(
  app: INestApplication,
  query: string,
  variables?: object,
  headers: Record<string, string> = {},
): Promise<Response> {
  const url = await app.getUrl()

  return fetch(`${url}/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ query, variables }),
  })
}

export async function sendQuery(
  app: INestApplication,
  query: string,
  variables?: object,
): Promise<unknown> {
  const response = await postQuery(app, query, variables)

  return response.json()
}
