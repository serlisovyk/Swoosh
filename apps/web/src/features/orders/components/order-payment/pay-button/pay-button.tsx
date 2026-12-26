'use client'

import { Button } from '@swoosh/ui'
import { usePayOrder } from '../../../hooks'
import type { PayOrderProps } from '../../../types'
import styles from './pay-button.module.css'

export function PayButton(props: PayOrderProps) {
  const { pay, isLeaving, failureMessage } = usePayOrder(props)

  return (
    <>
      <Button
        variant="orange"
        icon="arrow-right"
        isLoading={isLeaving}
        onClick={() => void pay()}
      >
        Pay now
      </Button>
      {failureMessage && (
        <p role="alert" className={styles.failure}>
          {failureMessage}
        </p>
      )}
    </>
  )
}
