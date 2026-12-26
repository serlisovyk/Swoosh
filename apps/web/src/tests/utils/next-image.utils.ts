import { jest } from '@jest/globals'

export async function mockNextImage() {
  const { default: exported } = await import('next/image')

  const component: unknown = Reflect.get(exported, 'default')

  jest.unstable_mockModule('next/image', () => ({ default: component }))
}
