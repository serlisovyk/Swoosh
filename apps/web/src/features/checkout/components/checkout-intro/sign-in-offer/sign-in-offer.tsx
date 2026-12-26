import Link from 'next/link'
import { ButtonLink } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { getSignInAddress } from '@/shared/session'
import styles from './sign-in-offer.module.css'

export function SignInOffer() {
  return (
    <div className={styles.offer}>
      <p>Already have an account?</p>
      <ButtonLink
        as={Link}
        href={getSignInAddress(ROUTES.CHECKOUT)}
        variant="outline"
      >
        Sign in
      </ButtonLink>
    </div>
  )
}
