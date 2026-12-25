import { ForbiddenException } from '@nestjs/common'

export class CaptchaException extends ForbiddenException {
  constructor() {
    super('Captcha check failed')
  }
}
