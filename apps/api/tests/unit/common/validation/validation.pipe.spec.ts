import type { Type } from '@nestjs/common'
import { describe, expect, test } from '@jest/globals'
import { IsString } from 'class-validator'
import { createValidationPipe } from '@/common/validation/validation.utils'

class NoteInput {
  @IsString()
  note!: string
}

function transform(
  input: object,
  metatype: Type<unknown> = NoteInput,
): Promise<unknown> {
  return createValidationPipe().transform(input, { type: 'body', metatype })
}

describe('InputValidationPipe', () => {
  test.each([
    [{ note: 'Ann\u0000' }, { note: 'INVALID' }],
    [
      { address: { city: '\u0000' }, tags: ['a', '\u0000'] },
      { 'address.city': 'INVALID', 'tags.1': 'INVALID' },
    ],
  ])('refuses the NUL character in %j', async (input, fields) => {
    await expect(transform(input)).rejects.toMatchObject({ fields })
  })

  test('takes a text without the NUL character', async () => {
    const input = { note: 'Ann' }

    expect(await transform(input)).toEqual(input)
  })

  test('leaves alone what it does not validate', async () => {
    const context: Record<string, unknown> = { text: '\u0000' }

    context.self = context

    expect(await transform(context, Object)).toBe(context)
  })
})
