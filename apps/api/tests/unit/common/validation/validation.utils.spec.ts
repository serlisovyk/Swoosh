import { describe, expect, test } from '@jest/globals'
import { toFieldErrors } from '@/common/validation/validation.utils'

describe('toFieldErrors', () => {
  test.each([
    [{ isNotEmpty: '', minLength: '', maxLength: '' }, 'REQUIRED'],
    [{ isDefined: '' }, 'REQUIRED'],
    [{ minLength: '' }, 'TOO_SHORT'],
    [{ arrayMinSize: '' }, 'TOO_SHORT'],
    [{ maxLength: '' }, 'TOO_LONG'],
    [{ arrayMaxSize: '' }, 'TOO_LONG'],
    [{ matches: '' }, 'INVALID'],
  ])('reads %o as %s', (constraints, code) => {
    const errors = [{ property: 'name', constraints }]

    expect(toFieldErrors(errors)).toEqual({ name: code })
  })

  test('joins the path of a nested field', () => {
    const errors = [
      {
        property: 'items',
        children: [
          {
            property: '0',
            children: [{ property: 'code', constraints: { matches: '' } }],
          },
        ],
      },
    ]

    expect(toFieldErrors(errors)).toEqual({ 'items.0.code': 'INVALID' })
  })

  test('has nothing to name without errors', () => {
    expect(toFieldErrors([])).toEqual({})
  })
})
