import { UseGuards } from '@nestjs/common'
import { CaptchaGuard } from './captcha.guard'

export function Captcha() {
  return UseGuards(CaptchaGuard)
}
