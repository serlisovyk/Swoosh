import { jest } from '@jest/globals'

export function readSearchParams() {
  return new URLSearchParams(window.location.search)
}

export function mockPathname() {
  const usePathname = jest.fn<() => string>(() => '/')

  jest.unstable_mockModule('next/navigation', () => ({
    usePathname,
    useSearchParams: readSearchParams,
    ServerInsertedHTMLContext: undefined,
  }))

  return usePathname
}
