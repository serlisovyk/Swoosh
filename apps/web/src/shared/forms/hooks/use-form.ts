'use client'

import { useActionState, useEffect, useRef } from 'react'
import { omitSecretFields, readFormValues, toFieldMessages } from '../utils'
import { INITIAL_FORM_STATE } from '../constants'
import type { FormOptions, FormState } from '../types'

export function useForm({ messages, check, send }: FormOptions) {
  const formRef = useRef<HTMLFormElement>(null)

  const [state, formAction, isSending] = useActionState(
    submit,
    INITIAL_FORM_STATE,
  )

  const { values, errors, failureMessage } = state

  useEffect(() => {
    const selector = '[aria-invalid="true"]'

    formRef.current?.querySelector<HTMLElement>(selector)?.focus()
  }, [errors])

  async function submit(
    _previousState: FormState,
    formData: FormData,
  ): Promise<FormState> {
    const sentValues = readFormValues(formData)
    const fieldErrors = check(sentValues)

    const nextState: FormState = {
      values: omitSecretFields(sentValues),
      errors: fieldErrors,
    }

    if (Object.keys(fieldErrors).length > 0) return nextState

    const failure = await send(sentValues)

    if (!failure) return nextState

    const { fields, message } = failure

    if (fields) return { ...nextState, errors: fields }

    return { ...nextState, failureMessage: message }
  }

  return {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages: toFieldMessages(errors, messages),
    failureMessage,
  }
}
