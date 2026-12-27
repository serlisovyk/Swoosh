import { describe, expect, test } from '@jest/globals'
import { getSignInAddress, readReturnAddress } from './return-address.utils'

function read(address: string) {
  return readReturnAddress(new URLSearchParams({ returnTo: address }))
}

describe('readReturnAddress', () => {
  test('takes a page of the panel', () => {
    expect(read('/orders?page=2')).toBe('/orders?page=2')
  })

  test.each(['', 'orders', '//evil.example', 'https://evil.example'])(
    'drops %j for the start',
    (value) => {
      expect(read(value)).toBe('/')
    },
  )

  test.each(['/sign-in', '/sign-in?returnTo=%2Forders'])(
    'drops %s, which would lead back to itself',
    (value) => {
      expect(read(value)).toBe('/')
    },
  )

  test('takes the start without an address', () => {
    expect(readReturnAddress(new URLSearchParams())).toBe('/')
  })
})

describe('getSignInAddress', () => {
  test('carries the address to come back to', () => {
    const address = getSignInAddress('/orders?page=2')

    expect(address).toBe('/sign-in?returnTo=%2Forders%3Fpage%3D2')
  })
})
