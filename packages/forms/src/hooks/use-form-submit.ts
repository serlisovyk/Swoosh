import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { flushSync } from 'react-dom'
import type { TurnstileInstance } from '@marsidev/react-turnstile'
import { get, useForm, type FieldValues } from 'react-hook-form'
import { getFieldMessage, isSingleValue, listFields } from '../utils'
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
  isBusy = false,
  onDirtyChange,
  submitActions,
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
    reset,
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

  const isDirty = onDirtyChange ? formState.isDirty : false

  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange])

  useEffect(() => {
    if (isSubmitting) return

    formRef.current
      ?.querySelector<HTMLElement>(INVALID_CONTROL_SELECTOR)
      ?.focus()
  }, [isSubmitting, submitCount])

  function takeSaved(sentValues: Values, savedValues: Values) {
    const latestValues = getValues()

    const focusedName = formRef.current?.contains(document.activeElement)
      ? document.activeElement?.getAttribute('name')
      : undefined

    flushSync(() => reset(savedValues))

    for (const { name } of listFields(fields, latestValues)) {
      const latest: unknown = get(latestValues, name)

      if (latest === get(sentValues, name)) continue

      if (isSingleValue<Values, typeof name>(latest)) {
        setValue(name, latest, { shouldDirty: true })
      }
    }

    if (focusedName) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${focusedName}"]`)
        ?.focus()
    }
  }

  async function send(values: Values, action?: string) {
    const captchaToken = captchaRef.current?.getResponse()

    if (captchaSiteKey && !captchaToken) {
      setFailureMessage(CAPTCHA_PENDING_MESSAGE)

      return
    }

    const answer = await onSubmit(values, captchaToken ?? '', action)

    const inputs = listFields(fields, values)

    for (const { name, type } of inputs) {
      if (type === FIELD_TYPE.PASSWORD) resetField(name)
    }

    if (!answer) return

    if ('savedValues' in answer) {
      takeSaved(values, answer.savedValues)

      return
    }

    const refusal = answer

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

    void handleSubmit((values) => send(values))(event)
  }

  function submitAs(action: string) {
    setFailureMessage(undefined)

    void handleSubmit((values) => send(values, action))()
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
    isBusy,
    submitActions,
    onAction: submitAs,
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
