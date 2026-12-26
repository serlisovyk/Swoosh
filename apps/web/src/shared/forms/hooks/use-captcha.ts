'use client'

import { useRef } from 'react'
import type { TurnstileInstance } from '@marsidev/react-turnstile'
import { CAPTCHA_PENDING_FAILURE } from '../constants'
import type { SendWithToken } from '../types'

export function useCaptcha() {
  const captchaRef = useRef<TurnstileInstance>(null)

  async function sendWithCaptcha(send: SendWithToken) {
    const captchaToken = captchaRef.current?.getResponse()

    if (!captchaToken) return CAPTCHA_PENDING_FAILURE

    const failure = await send(captchaToken)

    if (failure) captchaRef.current?.reset()

    return failure
  }

  return { captchaRef, sendWithCaptcha }
}
