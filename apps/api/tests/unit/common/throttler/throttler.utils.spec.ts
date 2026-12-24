import { describe, expect, test } from '@jest/globals'
import { isSameSecret } from '@/common/throttler/throttler.utils'

const SECRET = 'a-secret'

describe('isSameSecret', () => {
  test('takes the expected secret', () => {
    expect(isSameSecret(SECRET, SECRET)).toBe(true)
  })

  test.each([
    ['another one', 'b-secret'],
    ['a longer one', 'a-secret-too'],
    ['an empty one', ''],
    ['none', undefined],
    ['a list of them', [SECRET]],
  ])('refuses %s', (_, sent) => {
    expect(isSameSecret(sent, SECRET)).toBe(false)
  })

  test.each([SECRET, '', undefined])(
    'refuses %j when no secret is expected',
    (sent) => {
      expect(isSameSecret(sent, undefined)).toBe(false)
    },
  )
})
