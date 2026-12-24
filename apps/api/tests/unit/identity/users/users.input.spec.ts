import { describe, expect, test } from '@jest/globals'
import { createValidationPipe, ValidationException } from '@/common/validation'
import { NewUserInput } from '@/modules/identity/users/users.input'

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

  test.each(["o'brien+shop@example.com", 'jane@xn--bcher-kva.xn--p1ai'])(
    'takes the email %s',
    async (email) => {
      expect(await transform({ ...INPUT, email })).toEqual({ ...INPUT, email })
    },
  )

  test('takes a name without its outer spaces', async () => {
    const input = { ...INPUT, name: '  Ann ' }

    expect(await transform(input)).toEqual({ ...INPUT, name: 'Ann' })
  })

  test('takes a name and a phone', async () => {
    const input = { ...INPUT, name: 'Ann', phone: '12025550123' }

    expect(await transform(input)).toEqual(input)
  })

  test.each([
    'Zoë-Marie O’Neil',
    "Mary-Ann O'Neil",
    'J. A. B. Smith',
    'J.A.B. Smith',
    'J.A.Öberg',
    'John Adam Smith Jr.',
    '王小明',
  ])('takes the name %s', async (name) => {
    expect(await transform({ ...INPUT, name })).toEqual({ ...INPUT, name })
  })

  test.each([
    ['email', undefined, 'REQUIRED'],
    ['email', 'buyer', 'INVALID'],
    ['email', '"a\r\nBcc: x@evil.com"@example.com', 'INVALID'],
    ['email', 'a\u2028b@example.com', 'INVALID'],
    ['email', 'a\u202Eb@example.com', 'INVALID'],
    ['email', 'j\u0430ne@example.com', 'INVALID'],
    ['email', `${'a'.repeat(250)}@b.io`, 'TOO_LONG'],
    ['password', undefined, 'REQUIRED'],
    ['password', '12345', 'TOO_SHORT'],
    ['password', 'a'.repeat(129), 'TOO_LONG'],
    ['name', '', 'REQUIRED'],
    ['name', '   ', 'REQUIRED'],
    ['name', 'a'.repeat(101), 'TOO_LONG'],
    ['name', 'Ann evil.com', 'INVALID'],
    ['name', 'https://evil.io/gift', 'INVALID'],
    ['name', 'http://127.0.0.1', 'INVALID'],
    ['name', 'WWW.EVIL.IO', 'INVALID'],
    ['name', 'prize.été', 'INVALID'],
    ['name', 'Ann\nevil.com', 'INVALID'],
    ['phone', '+12025550123', 'INVALID'],
  ])('refuses the %s %j as %s', async (field, value, code) => {
    const error = await transform({ ...INPUT, [field]: value }).catch(
      (reason: unknown) => reason,
    )

    expect(error).toBeInstanceOf(ValidationException)
    expect(error).toHaveProperty('fields', { [field]: code })
  })
})
