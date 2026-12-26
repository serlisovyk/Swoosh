'use client'

import { Button, Input, PhoneInput } from '@swoosh/ui'
import { FormFailure, useForm, type FormValues } from '@/shared/forms'
import { useSession } from '@/shared/session'
import { useUpdateProfileMutation } from '../../../../queries'
import { checkProfileForm } from '../../../../validation'
import { PROFILE_MESSAGES } from '../../../../constants'
import styles from '../../../../styles/form.module.css'

export function ProfileForm() {
  const { user } = useSession()
  const { updateProfile } = useUpdateProfileMutation()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: PROFILE_MESSAGES,
    check: checkProfileForm,
    send: sendValues,
  })

  function sendValues(formValues: FormValues) {
    const { name = '', phone = '' } = formValues

    const input = { name: name.trim() || null, phone: phone || null }

    return updateProfile(input)
  }

  if (!user) return

  const { name = user.name ?? '', phone = user.phone ?? '' } = values

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      aria-label="Profile"
      noValidate
    >
      <Input
        label="Name"
        name="name"
        autoComplete="name"
        placeholder="Your full name"
        defaultValue={name.trim()}
        error={fieldMessages.name}
      />
      <PhoneInput
        label="Phone"
        name="phone"
        placeholder="Digits only"
        defaultValue={phone}
        error={fieldMessages.phone}
      />
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
      <Button type="submit" icon="arrow-right" isLoading={isSending}>
        Save
      </Button>
    </form>
  )
}
