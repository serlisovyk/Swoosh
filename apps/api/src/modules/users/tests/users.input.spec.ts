import { describe, expect, test } from '@jest/globals'
import { createValidationPipe, ValidationException } from '@/common/validation'
import { NewUserInput } from '../users.input'

const INPUT = { email: 'buyer@example.com', password: 'secret123' }

function transform(input: object): Promise<unknown> {
  return createValidationPipe().transform(input, {
    type: 'body',
    metatype: NewUserInput,
  })
}

describe('NewUserInput', () => {
  test('takes the email without outer spaces and in lower case', async () => {
    const input = { ...INPUT, email: '  Buyer@Example.com ' }

    expect(await transform(input)).toEqual({
      ...INPUT,
      email: 'buyer@example.com',
    })
  })

  test('takes a name without its outer spaces', async () => {
    const input = { ...INPUT, name: '  Ann ' }

    expect(await transform(input)).toEqual({ ...INPUT, name: 'Ann' })
  })

  test('takes a name and a phone', async () => {
    const input = { ...INPUT, name: 'Ann', phone: '+79161234567' }

    expect(await transform(input)).toEqual(input)
  })

  test.each([
    ['email', undefined, 'REQUIRED'],
    ['email', 'buyer', 'INVALID'],
    ['email', `${'a'.repeat(250)}@b.io`, 'TOO_LONG'],
    ['password', undefined, 'REQUIRED'],
    ['password', '12345', 'TOO_SHORT'],
    ['password', 'a'.repeat(129), 'TOO_LONG'],
    ['name', '', 'REQUIRED'],
    ['name', '   ', 'REQUIRED'],
    ['name', 'a'.repeat(101), 'TOO_LONG'],
    ['phone', '12345', 'INVALID'],
  ])('refuses the %s %j as %s', async (field, value, code) => {
    const error = await transform({ ...INPUT, [field]: value }).catch(
      (reason: unknown) => reason,
    )

    expect(error).toBeInstanceOf(ValidationException)
    expect(error).toHaveProperty('fields', { [field]: code })
  })
})
