import { describe, expect, test } from '@jest/globals'
import { checkRepeatedPassword } from './check-repeated-password.utils'

describe('checkRepeatedPassword', () => {
  test('refuses a second password that differs from the first', () => {
    const values = { password: 'first-secret' }

    expect(checkRepeatedPassword('other-secret', values)).toBe('INVALID')
    expect(checkRepeatedPassword('first-secret', values)).toBeUndefined()
  })
})
