import { BadRequestException } from '@nestjs/common'
import type { FieldErrors } from '@swoosh/shared'
import { VALIDATION_MESSAGE } from './validation.constants'

export class ValidationException extends BadRequestException {
  constructor(readonly fields: FieldErrors) {
    super(VALIDATION_MESSAGE)
  }
}
