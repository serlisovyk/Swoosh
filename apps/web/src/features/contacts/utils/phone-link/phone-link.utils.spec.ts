import { describe, expect, test } from '@jest/globals'
import { toPhoneLink } from './phone-link.utils'

describe('toPhoneLink', () => {
  test.each([
    ['+1 (555) 014-7000', 'tel:+15550147000'],
    ['555-0147', 'tel:5550147'],
    ['5550147', 'tel:5550147'],
  ])('keeps only the digits and the plus of "%s"', (phone, link) => {
    expect(toPhoneLink(phone)).toBe(link)
  })
})
