import Link from 'next/link'
import { ROUTES } from '@/shared/config'
import styles from './newsletter-consent.module.css'

export function NewsletterConsent() {
  return (
    <p className={styles.consent}>
      By subscribing you agree to the{' '}
      <Link href={ROUTES.PRIVACY} className={styles.link}>
        privacy policy
      </Link>
    </p>
  )
}
