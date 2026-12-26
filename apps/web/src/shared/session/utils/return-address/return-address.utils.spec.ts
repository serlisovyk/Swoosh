import { describe, expect, test } from '@jest/globals'
import { getSignInAddress, readReturnAddress } from './return-address.utils'

function read(value: string) {
  return readReturnAddress(new URLSearchParams({ returnTo: value }))
}

describe('readReturnAddress', () => {
  test.each([
    '/',
    '/account',
    '/account/orders?page=2',
    '/products/air-max#reviews',
  ])('keeps the path %s of the site', (path) => {
    const address = read(path)

    expect(address).toBe(path)
  })

  test.each([
    '',
    'account',
    'https://evil.example/account',
    'javascript:alert(1)',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n//evil.example',
    '/account\u0000',
    '/..//evil.example',
    '/.//evil.example',
    '/account/..\\..\\/evil.example',
    ' /account',
  ])('drops %j for the account page', (value) => {
    const address = read(value)

    expect(address).toBe('/account')
  })

  test.each([
    '/sign-in',
    '/sign-in/',
    '/sign-in?returnTo=%2Fcart',
    '/register',
    '/register#top',
    '/forgot-password',
    '/reset-password?token=secret',
  ])('drops the page %s, which would lead back to itself', (value) => {
    const address = read(value)

    expect(address).toBe('/account')
  })

  test('takes the account page without an address', () => {
    const address = readReturnAddress(new URLSearchParams())

    expect(address).toBe('/account')
  })
})

describe('getSignInAddress', () => {
  test('carries the address to come back to', () => {
    const address = getSignInAddress('/account/orders?page=2')

    expect(address).toBe('/sign-in?returnTo=%2Faccount%2Forders%3Fpage%3D2')
  })
})
