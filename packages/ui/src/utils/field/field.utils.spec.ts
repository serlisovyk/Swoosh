import { describe, expect, test } from '@jest/globals'
import {
  getControlAria,
  getControlPlaceholder,
  getErrorId,
} from './field.utils'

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

describe('getControlPlaceholder', () => {
  test.each([undefined, ''])(
    'is a space in the line look without one, given %p',
    (placeholder) => {
      expect(getControlPlaceholder('line', placeholder)).toBe(' ')
    },
  )

  test('keeps the placeholder of the caller', () => {
    expect(getControlPlaceholder('line', 'Jane Doe')).toBe('Jane Doe')
    expect(getControlPlaceholder('box', 'Jane Doe')).toBe('Jane Doe')
  })

  test('adds none to the box look', () => {
    expect(getControlPlaceholder('box', undefined)).toBeUndefined()
  })
})
