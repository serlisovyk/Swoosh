import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import type { TurnstileInstance } from '@marsidev/react-turnstile'
import { useForm, type FieldValues } from 'react-hook-form'
import { getFieldMessage } from '../utils'
import { CAPTCHA_PENDING_MESSAGE, INVALID_CONTROL_SELECTOR } from '../constants'
import type { FormItem, FormProps } from '../types'

export function useFormSubmit<Values extends FieldValues>({
  fields,
  defaultValues,
  captchaSiteKey,
  onSubmit,
}: FormProps<Values>) {
  const {
    register,
    handleSubmit,
    getFieldState,
    setError,
    resetField,
    formState,
  } = useForm<Values>({
    defaultValues,
    reValidateMode: 'onSubmit',
    shouldFocusError: false,
  })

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

    if (!refusal) return

    captchaRef.current?.reset()

    const inputs = fields.filter((item) => item.type !== 'content')

    let isShownAtFields = false

    for (const { name, type } of inputs) {
      if (type === 'password') resetField(name)

      const code = refusal.fields?.[name]

      if (!code) continue

      setError(name, { message: code })
      isShownAtFields = true
    }

    if (!isShownAtFields) setFailureMessage(refusal.message)
  }

  function submit(event: SyntheticEvent<HTMLFormElement>) {
    setFailureMessage(undefined)
    void handleSubmit(send)(event)
  }

  function getError(item: FormItem<Values>) {
    if (item.type === 'content') return

    const code = getFieldState(item.name, formState).error?.message

    if (code) return getFieldMessage(item, code)
  }

  return {
    formRef,
    captchaRef,
    register,
    getError,
    isSubmitting,
    failureMessage,
    submit,
  }
}
