import { jest } from '@jest/globals'

export async function mockRouter() {
  const push = jest.fn<(href: string, options: unknown) => void>()

  const { notFound } = await import('next/navigation')

  jest.unstable_mockModule('next/navigation', () => ({
    notFound,
    useRouter: () => ({ push }),
  }))

  return push
}
