import { BadRequestException } from '@nestjs/common'
import type { FieldErrors } from '@swoosh/shared'

export class ValidationException extends BadRequestException {
  constructor(readonly fields: FieldErrors) {
    super('Validation failed')
  }
}
