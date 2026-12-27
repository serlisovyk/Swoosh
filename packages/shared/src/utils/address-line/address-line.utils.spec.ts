import { describe, expect, test } from '@jest/globals'
import { toAddressLine } from './address-line.utils'

const EMPTY_ADDRESS = {
  company: null,
  street: null,
  house: null,
  city: null,
  region: null,
  postalCode: null,
}

describe('toAddressLine', () => {
  test('joins all parts in their order', () => {
    const address = {
      postalCode: '02134',
      region: 'Massachusetts',
      city: 'Boston',
      house: '12',
      street: 'Harbor Street',
      company: 'Acme',
    }

    expect(toAddressLine(address)).toBe(
      'Acme, Harbor Street, 12, Boston, Massachusetts, 02134',
    )
  })

  test('skips the parts that are not given', () => {
    const address = { ...EMPTY_ADDRESS, street: 'Harbor Street', city: '' }

    expect(toAddressLine(address)).toBe('Harbor Street')
  })

  test('gives an empty line for an empty address', () => {
    expect(toAddressLine(EMPTY_ADDRESS)).toBe('')
  })
})
