import { DrizzleQueryError } from 'drizzle-orm'
import { DatabaseError } from 'pg'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'
import { FIELD_BY_UNIQUE_INDEX } from './categories.constants'

export function rethrowAsTakenField(error: unknown): never {
  const cause = error instanceof DrizzleQueryError ? error.cause : undefined

  const index = cause instanceof DatabaseError ? cause.constraint : undefined
  const field = index && FIELD_BY_UNIQUE_INDEX.get(index)

  if (!field) throw error

  throw new ValidationException({ [field]: FIELD_ERROR_CODE.TAKEN })
}
