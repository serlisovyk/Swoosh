import { describe, expect, test } from '@jest/globals'
import { splitFullName } from './full-name.utils'

describe('splitFullName', () => {
  test.each([
    ['Jane Doe', 'Jane', 'Doe'],
    ['  Jane   van der Doe ', 'Jane', 'van der Doe'],
    ['Jane', 'Jane', ''],
    ['', '', ''],
  ])('splits "%s" into the first word and the rest', (...names) => {
    const [fullName, firstName, lastName] = names

    const parts = splitFullName(fullName)

    expect(parts).toEqual({ firstName, lastName })
  })
})
