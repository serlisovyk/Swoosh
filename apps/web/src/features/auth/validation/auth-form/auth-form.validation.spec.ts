import { describe, expect, test } from '@jest/globals'
import { checkRegisterForm } from './auth-form.validation'

const REGISTRATION = {
  email: 'jane@example.com',
  password: 'qwerty1235',
  repeatPassword: 'qwerty1235',
  consent: 'on',
}

describe('checkRegisterForm', () => {
  test('does not ask for a name or a phone', () => {
    const errors = checkRegisterForm({ ...REGISTRATION, name: '', phone: '' })

    expect(errors).toEqual({})
  })

  test.each([
    ['   ', 'REQUIRED'],
    ['jane', 'INVALID'],
    ['jane@example', 'INVALID'],
    ['jane doe@example.com', 'INVALID'],
    [`${'a'.repeat(243)}@example.com`, 'TOO_LONG'],
  ])('refuses the email %j', (email, code) => {
    const errors = checkRegisterForm({ ...REGISTRATION, email })

    expect(errors).toEqual({ email: code })
  })

  test('takes an email with spaces around it', () => {
    const email = ' jane@example.com '

    const errors = checkRegisterForm({ ...REGISTRATION, email })

    expect(errors).toEqual({})
  })

  test.each([
    ['a'.repeat(5), 'TOO_SHORT'],
    ['a'.repeat(129), 'TOO_LONG'],
  ])('refuses a password of a wrong length, %j', (password, code) => {
    const repeated = { password, repeatPassword: password }

    const errors = checkRegisterForm({ ...REGISTRATION, ...repeated })

    expect(errors).toEqual({ password: code })
  })

  test('asks for the rest of an empty form', () => {
    const errors = checkRegisterForm({})

    expect(errors).toEqual({
      email: 'REQUIRED',
      password: 'REQUIRED',
      repeatPassword: 'REQUIRED',
      consent: 'REQUIRED',
    })
  })

  test.each([
    ['name', 'a'.repeat(101), 'TOO_LONG'],
    ['phone', '1'.repeat(21), 'INVALID'],
    ['phone', '12a4', 'INVALID'],
    ['repeatPassword', 'qwerty1236', 'INVALID'],
  ])('refuses the %s %j', (field, value, code) => {
    const errors = checkRegisterForm({ ...REGISTRATION, [field]: value })

    expect(errors).toEqual({ [field]: code })
  })
})
