import { describe, expect, test } from '@jest/globals'
import { getControlAria, getErrorId } from './field.utils'

describe('getErrorId', () => {
  test('is made from the id of the control', () => {
    expect(getErrorId('email')).toBe('email-error')
  })
})

describe('getControlAria', () => {
  test('marks a wrong control and points to its message', () => {
    const aria = getControlAria('email', 'Enter an email', {})

    expect(aria).toEqual({
      'aria-invalid': true,
      'aria-describedby': 'email-error',
    })
  })

  test('keeps the description of the caller before the message', () => {
    const aria = getControlAria('email', 'Enter an email', {
      'aria-describedby': 'hint',
    })

    expect(aria['aria-describedby']).toBe('hint email-error')
  })

  test.each([undefined, ''])(
    'leaves what the caller passed when the error is %p',
    (error) => {
      const aria = getControlAria('email', error, {
        'aria-invalid': 'spelling',
        'aria-describedby': 'hint',
      })

      expect(aria).toEqual({
        'aria-invalid': 'spelling',
        'aria-describedby': 'hint',
      })
    },
  )

  test('adds nothing to a control without an error', () => {
    const aria = getControlAria('email', undefined, {})

    expect(aria).toEqual({
      'aria-invalid': undefined,
      'aria-describedby': undefined,
    })
  })
})
