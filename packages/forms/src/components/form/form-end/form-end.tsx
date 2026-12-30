'use client'

import { Button } from '@swoosh/ui'
import { useHydrated } from '../../../hooks'
import type { FormEndProps } from '../../../types'
import { FormFailure } from '../../form-failure'
import { Captcha } from './captcha'

export function FormEnd({
  captchaRef,
  captchaSiteKey,
  failureMessage,
  isSubmitting,
  isDisabled,
  submitLabel,
  submitIcon,
  submitVariant,
  submitClassName,
}: FormEndProps) {
  const isHydrated = useHydrated()

  return (
    <>
      {captchaSiteKey && <Captcha ref={captchaRef} siteKey={captchaSiteKey} />}
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button
        type="submit"
        icon={submitIcon}
        variant={submitVariant}
        className={submitClassName}
        isLoading={isSubmitting}
        disabled={isDisabled || !isHydrated}
      >
        {submitLabel}
      </Button>
    </>
  )
}
