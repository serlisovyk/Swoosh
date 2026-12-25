import { ValidationPipe, type ArgumentMetadata } from '@nestjs/common'
import { ValidationException } from './validation.exception'
import { findNulFields, toFieldErrors } from './validation.utils'

export class InputValidationPipe extends ValidationPipe {
  override async transform(
    value: unknown,
    metadata: ArgumentMetadata,
  ): Promise<unknown> {
    const fields = this.toValidate(metadata) ? findNulFields(value) : {}

    if (Object.keys(fields).length > 0) throw new ValidationException(fields)

    return super.transform(value, metadata)
  }
}

export function createValidationPipe(): ValidationPipe {
  return new InputValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new ValidationException(toFieldErrors(errors)),
  })
}
