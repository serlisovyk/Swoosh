import { jest } from '@jest/globals'
import { readSearchParams } from './next-navigation.utils'

export async function mockRouter() {
  const push = jest.fn<(href: string, options: unknown) => void>()

  const { notFound } = await import('next/navigation')

  jest.unstable_mockModule('next/navigation', () => ({
    notFound,
    useRouter: () => ({ push }),
    useSearchParams: readSearchParams,
    ServerInsertedHTMLContext: undefined,
  }))

  return push
}

export function mockRouterReplace() {
  const replace = jest.fn<(href: string) => void>()
  const router = { replace }

  jest.unstable_mockModule('next/navigation', () => ({
    redirect: replace,
    useRouter: () => router,
    usePathname: () => window.location.pathname,
    useSearchParams: readSearchParams,
    ServerInsertedHTMLContext: undefined,
  }))

  return replace
}
