import { jest } from '@jest/globals'

export function mockPathname() {
  const usePathname = jest.fn<() => string>(() => '/')

  jest.unstable_mockModule('next/navigation', () => ({ usePathname }))

  return usePathname
}
