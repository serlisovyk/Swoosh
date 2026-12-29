import { describe, expect, test } from '@jest/globals'
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from '../../constants'
import { toSlug } from './slug.utils'

describe('toSlug', () => {
  test.each([
    ['Running', 'running'],
    ['High-Tops', 'high-tops'],
    ['Meadow Runner 2', 'meadow-runner-2'],
    ['  Trail & road!  ', 'trail-road'],
  ])('makes a part of an address of %j', (name, slug) => {
    expect(toSlug(name)).toBe(slug)
  })

  test.each(['', '   ', 'Кросівки', '!?'])(
    'gives nothing for %j, without Latin letters or digits',
    (name) => {
      expect(toSlug(name)).toBe('')
    },
  )

  test('cuts a long name to the limit of an address', () => {
    const name = `${'a'.repeat(SLUG_MAX_LENGTH - 1)} and more`

    const slug = toSlug(name)

    expect(slug).toBe('a'.repeat(SLUG_MAX_LENGTH - 1))
    expect(SLUG_PATTERN.test(slug)).toBe(true)
  })
})
