import { describe, expect, test } from '@jest/globals'
import { CAPTCHA_TOKEN_HEADER } from '../../constants'
import { getCaptchaContext } from './captcha-context.utils'

describe('getCaptchaContext', () => {
  test('sends the token of the captcha in its header', () => {
    expect(getCaptchaContext('token-1')).toEqual({
      headers: { [CAPTCHA_TOKEN_HEADER]: 'token-1' },
    })
  })
})
