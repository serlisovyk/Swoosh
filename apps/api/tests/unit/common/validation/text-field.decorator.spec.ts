import type { Type } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import {
  Args,
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
  InputType,
  Query,
  Resolver,
} from '@nestjs/graphql'
import { describe, expect, test } from '@jest/globals'
import { printSchema } from 'graphql'
import { createValidationPipe, TextField } from '@/common/validation'

class NoteInput {
  @TextField(5)
  note!: string
}

class OptionalNoteInput {
  @TextField(5, { isOptional: true })
  note?: string | null
}

@InputType()
class DescribedNoteInput {
  @TextField(5, { description: 'What to remember' })
  note!: string
}

@Resolver()
class NoteResolver {
  @Query(() => Boolean)
  isNoted(@Args('input') _input: DescribedNoteInput): boolean {
    return true
  }
}

async function printNoteSchema(): Promise<string> {
  const app = await NestFactory.createApplicationContext(
    GraphQLSchemaBuilderModule,
    { logger: false },
  )

  const schema = await app.get(GraphQLSchemaFactory).create([NoteResolver])

  await app.close()

  return printSchema(schema)
}

function transform(input: object, metatype: Type<unknown>): Promise<unknown> {
  return createValidationPipe().transform(input, { type: 'body', metatype })
}

describe('TextField', () => {
  test('cuts the spaces around the text before it counts it', async () => {
    await expect(transform({ note: '  hello  ' }, NoteInput)).resolves.toEqual({
      note: 'hello',
    })
  })

  test.each([
    [{}, 'REQUIRED'],
    [{ note: '   ' }, 'REQUIRED'],
    [{ note: 'too long' }, 'TOO_LONG'],
  ])('refuses %o as %s', async (input, code) => {
    await expect(transform(input, NoteInput)).rejects.toMatchObject({
      fields: { note: code },
    })
  })

  test.each([[{}], [{ note: null }]])(
    'accepts %o if optional',
    async (input) => {
      await expect(transform(input, OptionalNoteInput)).resolves.toEqual(input)
    },
  )

  test('refuses a blank text also if optional', async () => {
    await expect(
      transform({ note: ' ' }, OptionalNoteInput),
    ).rejects.toMatchObject({ fields: { note: 'REQUIRED' } })
  })

  test('describes the field in the schema', async () => {
    await expect(printNoteSchema()).resolves.toContain(
      '"""What to remember"""\n  note: String!',
    )
  })
})
