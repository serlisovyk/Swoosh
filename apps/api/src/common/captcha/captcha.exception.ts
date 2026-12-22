import { ForbiddenException } from '@nestjs/common'
import { CAPTCHA_FAILED_MESSAGE } from './captcha.constants'

export class CaptchaException extends ForbiddenException {
  constructor() {
    super(CAPTCHA_FAILED_MESSAGE)
  }
}
