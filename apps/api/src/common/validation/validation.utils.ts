import { ValidationPipe, type ValidationError } from '@nestjs/common'
import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { ValidationException } from './validation.exception.js'
import { FIELD_ERROR_BY_CONSTRAINT } from './validation.constants.js'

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

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new ValidationException(toFieldErrors(errors)),
  })
}
