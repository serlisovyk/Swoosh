import type { INestApplication } from '@nestjs/common'
import { createApp } from '@/app.factory'

export async function createTestApp(): Promise<INestApplication> {
  const app = await createApp({ logger: false })

  await app.listen(0, '127.0.0.1')

  return app
}

export async function sendQuery(
  app: INestApplication,
  query: string,
  variables?: object,
): Promise<unknown> {
  const response = await fetch(`${await app.getUrl()}/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })

  return response.json()
}
