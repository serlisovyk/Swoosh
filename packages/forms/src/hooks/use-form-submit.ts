import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import type { TurnstileInstance } from '@marsidev/react-turnstile'
import { useForm, type FieldValues } from 'react-hook-form'
import { getFieldMessage, listFields } from '../utils'
import {
  CAPTCHA_PENDING_MESSAGE,
  FIELD_TYPE,
  INVALID_CONTROL_SELECTOR,
} from '../constants'
import type { FieldSchema, FormProps } from '../types'
import { useFollowedValues } from './use-followed-values'

export function useFormSubmit<Values extends FieldValues>({
  fields,
  defaultValues,
  captchaSiteKey,
  disabled: isDisabled = false,
  submitLabel,
  submitIcon,
  submitVariant,
  submitClassName,
  onSubmit,
}: FormProps<Values>) {
  const {
    control,
    register,
    handleSubmit,
    getFieldState,
    setError,
    resetField,
    getValues,
    setValue,
    formState,
  } = useForm<Values>({
    defaultValues,
    reValidateMode: 'onSubmit',
    shouldFocusError: false,
  })

  const passOnEdit = useFollowedValues(fields, getValues, setValue)

  const formRef = useRef<HTMLFormElement>(null)
  const captchaRef = useRef<TurnstileInstance>(null)

  const [failureMessage, setFailureMessage] = useState<string>()

  const { isSubmitting, submitCount } = formState

  useEffect(() => {
    if (isSubmitting) return

    formRef.current
      ?.querySelector<HTMLElement>(INVALID_CONTROL_SELECTOR)
      ?.focus()
  }, [isSubmitting, submitCount])

  async function send(values: Values) {
    const captchaToken = captchaRef.current?.getResponse()

    if (captchaSiteKey && !captchaToken) {
      setFailureMessage(CAPTCHA_PENDING_MESSAGE)

      return
    }

    const refusal = await onSubmit(values, captchaToken ?? '')

    const inputs = listFields(fields, values)

    for (const { name, type } of inputs) {
      if (type === FIELD_TYPE.PASSWORD) resetField(name)
    }

    if (!refusal) return

    captchaRef.current?.reset()

    let isShownAtFields = false

    for (const { name, visibleWhen } of inputs) {
      const code = refusal.fields?.[name]

      const isHidden = visibleWhen?.(values) === false

      if (!code || isHidden) continue

      setError(name, { message: code })
      isShownAtFields = true
    }

    if (!isShownAtFields) setFailureMessage(refusal.message)
  }

  function submit(event: SyntheticEvent<HTMLFormElement>) {
    setFailureMessage(undefined)
    void handleSubmit(send)(event)
  }

  function getError(field: FieldSchema<Values>) {
    const code = getFieldState(field.name, formState).error?.message

    if (code) return getFieldMessage(field, code)
  }

  const end = {
    captchaRef,
    captchaSiteKey,
    failureMessage,
    isSubmitting,
    isDisabled,
    submitLabel,
    submitIcon,
    submitVariant,
    submitClassName,
  }

  const parts = {
    control,
    register,
    getError,
    isDisabled,
    passOnEdit,
    end,
  }

  return { formRef, parts, submit }
}
