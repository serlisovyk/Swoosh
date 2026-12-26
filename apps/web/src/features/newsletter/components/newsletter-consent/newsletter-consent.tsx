import Link from 'next/link'
import { ROUTES } from '@/shared/config'
import type { NewsletterConsentProps } from '../../types'
import styles from './newsletter-consent.module.css'

export function NewsletterConsent({ className }: NewsletterConsentProps) {
  return (
    <p className={[styles.consent, className].join(' ')}>
      By subscribing you agree to the{' '}
      <Link href={ROUTES.PRIVACY} className={styles.link}>
        privacy policy
      </Link>
    </p>
  )
}
