import { DrizzleQueryError } from 'drizzle-orm'
import { ValidationException } from '@/common/validation'

export function describeError(error: unknown): string {
  if (error instanceof ValidationException) return JSON.stringify(error.fields)

  if (error instanceof DrizzleQueryError) return String(error.cause)

  return String(error)
}
