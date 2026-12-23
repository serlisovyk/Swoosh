import { DrizzleQueryError } from 'drizzle-orm'
import { DatabaseError } from 'pg'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'
import { ARTICLE_SLUG_INDEX } from './blog.constants'

export function rethrowAsTakenSlug(error: unknown): never {
  const cause = error instanceof DrizzleQueryError ? error.cause : undefined

  const index = cause instanceof DatabaseError ? cause.constraint : undefined

  if (index !== ARTICLE_SLUG_INDEX) throw error

  throw new ValidationException({ slug: FIELD_ERROR_CODE.TAKEN })
}
