import type { Ref } from 'react'
import type { TurnstileInstance } from '@marsidev/react-turnstile'
import type { ApiFailure } from '@/shared/apollo'

export type SendWithToken = (
  captchaToken: string,
) => Promise<ApiFailure | undefined>

export interface CaptchaProps {
  ref: Ref<TurnstileInstance>
}
