import { jest } from '@jest/globals'

export function mockCacheLife() {
  const cacheLife = jest.fn()

  jest.unstable_mockModule('next/cache', () => ({ cacheLife }))

  return cacheLife
}
