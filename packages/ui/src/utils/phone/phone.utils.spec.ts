import { describe, expect, test } from '@jest/globals'
import { removePhoneSeparators } from './phone.utils'

describe('removePhoneSeparators', () => {
  test.each([
    ['+1 (202) 555-0123', '12025550123'],
    ['44 20\u00a07946\t0958', '442079460958'],
    ['12025550123', '12025550123'],
    ['+ () -', ''],
    ['', ''],
  ])('turns %p into %p', (phone, digits) => {
    expect(removePhoneSeparators(phone)).toBe(digits)
  })

  test('keeps what a form has to reject', () => {
    expect(removePhoneSeparators('1.202 ext 5')).toBe('1.202ext5')
  })
})
