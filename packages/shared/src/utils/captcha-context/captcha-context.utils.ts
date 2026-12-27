import { CAPTCHA_TOKEN_HEADER } from '../../constants'

export function getCaptchaContext(captchaToken: string) {
  return { headers: { [CAPTCHA_TOKEN_HEADER]: captchaToken } }
}
