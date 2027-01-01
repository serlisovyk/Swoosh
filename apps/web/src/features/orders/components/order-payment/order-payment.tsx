'use client'

import { useSearchParams } from 'next/navigation'
import { Button, Icon } from '@swoosh/ui'
import { usePaymentWait } from '../../hooks'
import { getPaymentState } from '../../utils'
import {
  PAYMENT_NOTICES,
  PAYMENT_RETURN_PARAMETER,
  PAYMENT_RETURN_VALUE,
  PAYMENT_STATE,
} from '../../constants'
import type { OrderPaymentProps } from '../../types'
import { PayButton } from './pay-button'
import styles from './order-payment.module.css'

export function OrderPayment({ order, proof, onRefresh }: OrderPaymentProps) {
  const searchParams = useSearchParams()

  const returnMark = searchParams.get(PAYMENT_RETURN_PARAMETER)

  const isFromPayment = returnMark === PAYMENT_RETURN_VALUE
  const state = getPaymentState(order, isFromPayment)
  const isWaiting = state === PAYMENT_STATE.WAITING

  const { isAnswerLate, checkAgain } = usePaymentWait(isWaiting, onRefresh)

  if (!state) return

  const shownState = isAnswerLate ? PAYMENT_STATE.UNANSWERED : state
  const { ICON, TEXT } = PAYMENT_NOTICES[shownState]

  return (
    <div className={styles.payment}>
      <output className={styles.notice}>
        <Icon name={ICON} />
        {TEXT}
      </output>
      {shownState === PAYMENT_STATE.UNPAID && (
        <PayButton proof={proof} onRefresh={onRefresh} />
      )}
      {isAnswerLate && (
        <Button variant="outline" onClick={checkAgain}>
          Check again
        </Button>
      )}
    </div>
  )
}
