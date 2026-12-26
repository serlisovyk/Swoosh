import { describe, expect, test } from '@jest/globals'
import type { CheckedValues } from '../../tests/types'
import type { FieldSchema } from '../../types'
import { checkField, getFieldMessage } from './check-field.utils'

const VALUES: CheckedValues = {
  text: '',
  password: 'qwerty1235',
  agreed: false,
}

const TEXT: FieldSchema<CheckedValues> = {
  type: 'text',
  name: 'text',
  label: 'Text',
}

const EMAIL: FieldSchema<CheckedValues> = { ...TEXT, type: 'email' }

const PASSWORD: FieldSchema<CheckedValues> = { ...TEXT, type: 'password' }

const PHONE: FieldSchema<CheckedValues> = {
  type: 'phone',
  name: 'text',
  label: 'P',
}

const CHECKBOX: FieldSchema<CheckedValues> = {
  type: 'checkbox',
  name: 'agreed',
  label: 'I agree',
}

const REPEAT: FieldSchema<CheckedValues> = {
  type: 'password',
  name: 'text',
  label: 'Again',
  check: (value, { password }) => {
    if (value !== password) return 'INVALID'
  },
}

describe('checkField', () => {
  test.each([
    ['an empty text', TEXT, ''],
    ['a blank text', TEXT, '   '],
    ['an empty password', PASSWORD, ''],
    ['an unchecked box', CHECKBOX, false],
    ['a choice never made', TEXT, null],
    ['a value never set', TEXT, undefined],
  ])('asks for %s of a required field', (_name, field, value) => {
    const code = checkField({ ...field, required: true }, value, VALUES)

    expect(code).toBe('REQUIRED')
  })

  test.each([
    ['text', TEXT, ''],
    ['email', EMAIL, ''],
    ['password', PASSWORD, ''],
    ['phone', PHONE, ''],
    ['checkbox', CHECKBOX, false],
  ])('leaves an empty optional %s alone', (_name, field, value) => {
    expect(checkField(field, value, VALUES)).toBeUndefined()
  })

  test.each([
    [EMAIL, 'jane@example.com', undefined],
    [EMAIL, ' jane@example.com ', undefined],
    [EMAIL, 'jane', 'INVALID'],
    [EMAIL, 'jane@example', 'INVALID'],
    [EMAIL, 'jane doe@example.com', 'INVALID'],
    [EMAIL, `${'a'.repeat(243)}@example.com`, 'TOO_LONG'],
    [PASSWORD, 'a'.repeat(5), 'TOO_SHORT'],
    [PASSWORD, ' '.repeat(6), undefined],
    [PASSWORD, 'a'.repeat(128), undefined],
    [PASSWORD, 'a'.repeat(129), 'TOO_LONG'],
    [PHONE, '5550100', undefined],
    [PHONE, '+5550100', 'INVALID'],
    [PHONE, '1'.repeat(21), 'INVALID'],
  ])('checks the shape of a $type: %j', (field, value, code) => {
    expect(checkField(field, value, VALUES)).toBe(code)
  })

  test('lets the check of a field see the other values', () => {
    expect(checkField(REPEAT, 'qwerty1235', VALUES)).toBeUndefined()
    expect(checkField(REPEAT, 'qwerty', VALUES)).toBe('INVALID')
  })

  test('puts the check of a field before the check of its type', () => {
    expect(checkField(REPEAT, 'ab', VALUES)).toBe('INVALID')
  })
})

describe('getFieldMessage', () => {
  test('gives the text of the type', () => {
    expect(getFieldMessage(EMAIL, 'REQUIRED')).toBe('Enter your email.')
  })

  test('takes a text of the field in its place', () => {
    const field = { ...PASSWORD, messages: { REQUIRED: 'Repeat it.' } }

    expect(getFieldMessage(field, 'REQUIRED')).toBe('Repeat it.')
    expect(getFieldMessage(field, 'TOO_SHORT')).toContain('at least 6')
  })

  test('has a text for a code that has none', () => {
    expect(getFieldMessage(TEXT, 'TAKEN')).toBe('Check this field.')
  })
})
