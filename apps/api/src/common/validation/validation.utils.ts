import type { ValidationError } from '@nestjs/common'
import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { toDatabaseError } from '@/common/database'
import { ValidationException } from './validation.exception'
import {
  FIELD_ERROR_BY_CONSTRAINT,
  NUL_CHARACTER,
} from './validation.constants'

export function toFieldErrors(
  errors: ValidationError[],
  parentPath = '',
): FieldErrors {
  const fields: FieldErrors = {}

  for (const { property, constraints, children = [] } of errors) {
    const path = `${parentPath}${property}`

    if (constraints) {
      const known = FIELD_ERROR_BY_CONSTRAINT.find(
        ([constraint]) => constraint in constraints,
      )

      fields[path] = known?.[1] ?? FIELD_ERROR_CODE.INVALID
    }

    Object.assign(fields, toFieldErrors(children, `${path}.`))
  }

  return fields
}

export function findNulFields(value: unknown, parentPath = ''): FieldErrors {
  const fields: FieldErrors = {}

  if (typeof value !== 'object' || value === null) return fields

  for (const [property, nested] of Object.entries(value)) {
    const path = `${parentPath}${property}`
    const hasNul = typeof nested === 'string' && nested.includes(NUL_CHARACTER)

    if (hasNul) fields[path] = FIELD_ERROR_CODE.INVALID

    Object.assign(fields, findNulFields(nested, `${path}.`))
  }

  return fields
}

export function checkReadVersion(current: number, read: number): void {
  if (current !== read) {
    throw new ValidationException({ version: FIELD_ERROR_CODE.CHANGED })
  }
}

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
