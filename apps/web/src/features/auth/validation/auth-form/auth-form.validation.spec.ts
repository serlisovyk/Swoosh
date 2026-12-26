import { describe, expect, test } from '@jest/globals'
import { checkLoginForm } from './auth-form.validation'

const LOGIN = { email: 'jane@example.com', password: 'qwerty1235' }

describe('checkLoginForm', () => {
  test('finds nothing wrong in a filled form', () => {
    const errors = checkLoginForm(LOGIN)

    expect(errors).toEqual({})
  })

  test('asks for both fields of an empty form', () => {
    const errors = checkLoginForm({})

    expect(errors).toEqual({ email: 'REQUIRED', password: 'REQUIRED' })
  })

  test.each([
    ['   ', 'REQUIRED'],
    ['jane', 'INVALID'],
    ['jane@example', 'INVALID'],
    ['jane doe@example.com', 'INVALID'],
    [`${'a'.repeat(243)}@example.com`, 'TOO_LONG'],
  ])('refuses the email %j', (email, code) => {
    const errors = checkLoginForm({ ...LOGIN, email })

    expect(errors).toEqual({ email: code })
  })

  test('takes an email with spaces around it', () => {
    const errors = checkLoginForm({ ...LOGIN, email: ' jane@example.com ' })

    expect(errors).toEqual({})
  })

  test.each([
    ['a'.repeat(5), 'TOO_SHORT'],
    ['a'.repeat(129), 'TOO_LONG'],
  ])('refuses a password of a wrong length, %j', (password, code) => {
    const errors = checkLoginForm({ ...LOGIN, password })

    expect(errors).toEqual({ password: code })
  })
})
