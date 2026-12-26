'use client'

import type { FieldValues } from 'react-hook-form'
import { Button } from '@swoosh/ui'
import { useFormSubmit, useHydrated } from '../../hooks'
import type { FormProps } from '../../types'
import { FormFailure } from '../form-failure'
import { Captcha } from './captcha'
import { FormField } from './form-field'
import styles from './form.module.css'

export function Form<Values extends FieldValues>(props: FormProps<Values>) {
  const {
    fields,
    submitLabel,
    submitIcon,
    captchaSiteKey,
    className,
    'aria-label': ariaLabel,
  } = props

  const {
    formRef,
    captchaRef,
    register,
    getError,
    isSubmitting,
    failureMessage,
    submit,
  } = useFormSubmit(props)

  const isHydrated = useHydrated()

  return (
    <form
      ref={formRef}
      method="post"
      className={[styles.form, className].join(' ')}
      aria-label={ariaLabel}
      onSubmit={submit}
      noValidate
    >
      {fields.map((item) => (
        <FormField
          key={item.type === 'content' ? item.key : item.name}
          item={item}
          register={register}
          error={getError(item)}
        />
      ))}
      {captchaSiteKey && <Captcha ref={captchaRef} siteKey={captchaSiteKey} />}
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button
        type="submit"
        icon={submitIcon}
        isLoading={isSubmitting}
        disabled={!isHydrated}
      >
        {submitLabel}
      </Button>
    </form>
  )
}
