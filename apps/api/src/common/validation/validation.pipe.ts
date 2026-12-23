import { ValidationPipe, type ArgumentMetadata } from '@nestjs/common'
import { ValidationException } from './validation.exception'
import { findNulFields } from './null-character.utils'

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
