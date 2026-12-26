'use client'

import { useState } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { readPublicEnv } from '@/shared/config'
import { CAPTCHA_OPTIONS } from '../../constants'
import type { CaptchaProps } from '../../types'
import { FormFailure } from '../form-failure'

export function Captcha({ ref }: CaptchaProps) {
  const { turnstileSiteKey } = readPublicEnv()

  const [hasFailed, setHasFailed] = useState(false)

  return (
    <div>
      <Turnstile
        ref={ref}
        siteKey={turnstileSiteKey}
        options={CAPTCHA_OPTIONS}
        scriptOptions={{ onError: () => setHasFailed(true) }}
        onSuccess={() => setHasFailed(false)}
        onError={() => setHasFailed(true)}
      />
      {hasFailed && (
        <FormFailure>
          The check that you are not a robot did not work. Check the connection,
          turn off content blockers and reload the page.
        </FormFailure>
      )}
    </div>
  )
}
