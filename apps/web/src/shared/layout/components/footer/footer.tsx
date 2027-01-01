import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { FooterProps } from '../../types'
import { NavLink } from '../nav-link'
import { FooterCredits } from './footer-credits'
import { FooterNavigation } from './footer-navigation'
import { FooterSocial } from './footer-social'
import styles from './footer.module.css'

export function Footer({ contacts, newsletterForm }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <div className={styles.brand}>
          <Link href={ROUTES.HOME} className={styles.logo}>
            <Image
              src="/logo-footer.svg"
              alt={SHOP_NAME}
              width={187}
              height={44}
              className={styles.logoPicture}
            />
          </Link>
          <div className={styles.social}>
            <FooterSocial />
          </div>
          <div className={styles.contacts}>
            <Suspense>{contacts}</Suspense>
          </div>
        </div>
        <FooterNavigation />
        {newsletterForm && (
          <section className={styles.newsletter}>
            <div>
              <Heading level={2} className={styles.title}>
                Newsletter
              </Heading>
              <p className={styles.text}>Subscribe to news and discounts</p>
            </div>
            {newsletterForm}
          </section>
        )}
      </div>
      <div className={styles.bottom}>
        <div className={styles.bottomContent}>
          <p className={styles.copyright}>
            © 2026 {SHOP_NAME} - Online store of original sneakers
          </p>
          <NavLink href={ROUTES.PRIVACY} className={styles.privacy}>
            Privacy policy
          </NavLink>
        </div>
        <FooterCredits />
      </div>
    </footer>
  )
}
