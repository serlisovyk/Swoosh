import type { FieldErrors } from '@swoosh/shared'
import { toDatabaseError } from '@/common/database'
import { ValidationException } from './validation.exception'

export function rethrowAsFieldErrors(
  fieldsByConstraint: Map<string, FieldErrors>,
): (error: unknown) => never {
  return (error) => {
    const constraint = toDatabaseError(error)?.constraint
    const fields = constraint && fieldsByConstraint.get(constraint)

    if (!fields) throw error

    throw new ValidationException(fields)
  }
}
