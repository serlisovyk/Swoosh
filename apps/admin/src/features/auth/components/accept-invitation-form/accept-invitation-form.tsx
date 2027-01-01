import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Form } from '@swoosh/forms'
import { ROUTES } from '@/shared/config'
import { useAcceptInvitationMutation } from '../../queries'
import {
  DEAD_INVITATION_MESSAGE,
  LINK_TOKEN_PARAMETER,
  NEW_PASSWORD_FIELDS,
} from '../../constants'
import type { NewPasswordValues } from '../../types'
import { InvitationDone } from './invitation-done'
import styles from '../../styles/auth-form.module.css'

export function AcceptInvitationForm() {
  const { acceptInvitation } = useAcceptInvitationMutation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [isAccepted, setIsAccepted] = useState(false)
  const [isRefused, setIsRefused] = useState(false)

  const token = searchParams.get(LINK_TOKEN_PARAMETER) ?? ''

  async function handleSubmit({ password }: NewPasswordValues) {
    const failure = await acceptInvitation({ token, password })

    if (failure) {
      setIsRefused(Boolean(failure.fields?.token))

      return failure
    }

    setIsAccepted(true)
    await navigate(ROUTES.ACCEPT_INVITATION, { replace: true })
  }

  if (isAccepted) return <InvitationDone />

  if (!token || isRefused) return <output>{DEAD_INVITATION_MESSAGE}</output>

  return (
    <Form
      className={styles.form}
      fields={NEW_PASSWORD_FIELDS}
      submitLabel="Set password"
      submitIcon="arrow-right"
      onSubmit={handleSubmit}
    />
  )
}
