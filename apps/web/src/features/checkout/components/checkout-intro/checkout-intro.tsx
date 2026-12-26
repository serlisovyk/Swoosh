'use client'

import { useSession } from '@/shared/session'
import { PromoCodeStrip } from './promo-code-strip'
import { SignInOffer } from './sign-in-offer'
import styles from './checkout-intro.module.css'

export function CheckoutIntro() {
  const { isGuest } = useSession()

  return (
    <div className={styles.intro}>
      {isGuest && <SignInOffer />}
      <PromoCodeStrip />
    </div>
  )
}
