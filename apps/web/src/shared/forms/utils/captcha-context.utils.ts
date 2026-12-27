import { CAPTCHA_TOKEN_HEADER } from '@swoosh/shared'

export function getCaptchaContext(captchaToken: string) {
  return { headers: { [CAPTCHA_TOKEN_HEADER]: captchaToken } }
}
