'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { Button } from '@swoosh/ui'
import type { ApiFailure } from '@/shared/apollo'
import { FormFailure } from '@/shared/forms'
import { getSignInAddress, useSession } from '@/shared/session'
import { LINK_TOKEN_PARAMETER } from '../../constants'
import type { LinkConfirmationProps } from '../../types'
import { AuthSkeleton } from '../auth-skeleton'
import { PanelNotice } from '../panel-notice'
import styles from './link-confirmation.module.css'

export function LinkConfirmation({
  texts,
  confirm,
  isConfirming,
}: LinkConfirmationProps) {
  const { isLoading, isGuest } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [isDone, setIsDone] = useState(false)
  const [failure, setFailure] = useState<ApiFailure>()

  const token = searchParams.get(LINK_TOKEN_PARAMETER) ?? ''
  const isTaken = failure?.fields?.email === FIELD_ERROR_CODE.TAKEN

  async function handleConfirm() {
    setFailure(undefined)

    const confirmFailure = await confirm(token)

    if (confirmFailure) {
      setFailure(confirmFailure)

      return
    }

    setIsDone(true)
    router.replace(pathname, { scroll: false })
  }

  if (isDone) return <PanelNotice {...texts.DONE} />

  if (!token || failure?.fields?.token) {
    return <PanelNotice {...texts.DEAD_LINK} />
  }

  if (isTaken && texts.TAKEN) return <PanelNotice {...texts.TAKEN} />

  if (isLoading) return <AuthSkeleton />

  if (isGuest) {
    const signInAddress = getSignInAddress(`${pathname}?${searchParams}`)

    return (
      <PanelNotice
        text={texts.GUEST}
        link={{ href: signInAddress, label: 'Sign in' }}
      />
    )
  }

  return (
    <div className={styles.confirmation}>
      <p>{texts.INTRO}</p>
      {failure && <FormFailure>{failure.message}</FormFailure>}
      <Button
        icon="arrow-right"
        isLoading={isConfirming}
        onClick={() => void handleConfirm()}
      >
        {texts.BUTTON}
      </Button>
    </div>
  )
}
