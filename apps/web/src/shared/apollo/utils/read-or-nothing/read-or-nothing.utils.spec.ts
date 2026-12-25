import { notFound } from 'next/navigation'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { mockConnection } from '@/tests/utils'

const connection = mockConnection()

const { readOrNothing } = await import('./read-or-nothing.utils')

afterEach(() => void jest.clearAllMocks())

describe('readOrNothing', () => {
  test('gives what was read', async () => {
    const data = await readOrNothing(async () => 'data')

    expect(data).toBe('data')
    expect(connection).not.toHaveBeenCalled()
  })

  test('gives nothing after a failure and waits for a visitor', async () => {
    const read = jest.fn<() => Promise<string>>(async () => {
      throw new TypeError('fetch failed')
    })

    const data = await readOrNothing(read)

    expect(data).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })

  test('passes on what Next throws on purpose', async () => {
    const read = readOrNothing(async () => {
      notFound()
    })

    await expect(read).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    expect(connection).not.toHaveBeenCalled()
  })
})
