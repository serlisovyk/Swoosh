import { describe, expect, test } from '@jest/globals'
import { isInnerAddress } from './inner-address.utils'

describe('isInnerAddress', () => {
  test.each([
    '/',
    '/orders?page=2',
    '/account/orders',
    '/products/air-max#reviews',
  ])('takes %s for a path of the site', (address) => {
    const isInner = isInnerAddress(address)

    expect(isInner).toBe(true)
  })

  test.each([
    '',
    'orders',
    ' /orders',
    'https://evil.example',
    'javascript:alert(1)',
    '//evil.example',
    '/\\evil.example',
    '/..//evil.example',
    '/\t/evil.example',
    '/\n//evil.example',
    '/orders\u0000',
  ])('refuses %j', (address) => {
    const isInner = isInnerAddress(address)

    expect(isInner).toBe(false)
  })
})
