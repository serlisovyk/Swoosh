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
  isBusy,
  submitActions = [],
  onAction,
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
      {submitActions.map(({ value, label, variant }) => (
        <Button
          key={value}
          variant={variant}
          className={submitClassName}
          isLoading={isSubmitting || isBusy}
          disabled={isDisabled || !isHydrated}
          onClick={() => onAction(value)}
        >
          {label}
        </Button>
      ))}
      <Button
        type="submit"
        icon={submitIcon}
        variant={submitVariant}
        className={submitClassName}
        isLoading={isSubmitting || isBusy}
        disabled={isDisabled || !isHydrated}
      >
        {submitLabel}
      </Button>
    </>
  )
}
