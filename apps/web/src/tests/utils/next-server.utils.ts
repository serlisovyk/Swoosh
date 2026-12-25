import { jest } from '@jest/globals'

export function mockConnection() {
  const connection = jest.fn<() => Promise<void>>()

  jest.unstable_mockModule('next/server', () => ({ connection }))

  return connection
}
