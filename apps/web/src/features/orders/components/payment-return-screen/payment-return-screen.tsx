'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useKeptOrderAddress } from '../../hooks'
import { toReturnAddress } from '../../utils'
import type { PaymentReturnProps } from '../../types'
import { OrderSkeleton } from '../order-skeleton'
import { ReturnNotice } from './return-notice'
import styles from './payment-return-screen.module.css'

export function PaymentReturnScreen({ isFromSuccess }: PaymentReturnProps) {
  const address = useKeptOrderAddress()
  const router = useRouter()

  useEffect(() => {
    if (address) router.replace(toReturnAddress(address, isFromSuccess))
  }, [address, isFromSuccess, router])

  return (
    <div className={styles.screen}>
      {address === null ? <ReturnNotice /> : <OrderSkeleton />}
    </div>
  )
}
