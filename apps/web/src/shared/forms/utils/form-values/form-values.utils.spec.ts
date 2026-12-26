import { describe, expect, test } from '@jest/globals'
import {
  omitSecretFields,
  readFormValues,
  toFieldMessages,
} from './form-values.utils'

describe('readFormValues', () => {
  test('takes the texts and leaves the files', () => {
    const formData = new FormData()
    formData.append('name', 'Jane Doe')
    formData.append('photo', new Blob(['photo']))

    const values = readFormValues(formData)

    expect(values).toEqual({ name: 'Jane Doe' })
  })
})

describe('omitSecretFields', () => {
  test('drops the passwords', () => {
    const values = omitSecretFields({
      email: 'jane@example.com',
      password: 'qwerty1235',
      repeatPassword: 'qwerty1235',
    })

    expect(values).toEqual({ email: 'jane@example.com' })
  })
})

describe('toFieldMessages', () => {
  const messages = { email: { TAKEN: 'Taken' } }

  test('gives each wrong field the text of its code', () => {
    const fieldMessages = toFieldMessages({ email: 'TAKEN' }, messages)

    expect(fieldMessages).toEqual({ email: 'Taken' })
  })

  test.each(['email', 'name'])(
    'has a text for a code of %s without one',
    (field) => {
      const fieldMessages = toFieldMessages({ [field]: 'INVALID' }, messages)

      expect(fieldMessages).toEqual({ [field]: 'Check this field.' })
    },
  )
})
