import { jest } from '@jest/globals'

export function mockQuery() {
  const query = jest.fn<(options: unknown) => Promise<unknown>>()

  jest.unstable_mockModule(
    '@/shared/apollo/config/server-client.config',
    () => ({
      query,
    }),
  )

  return query
}
