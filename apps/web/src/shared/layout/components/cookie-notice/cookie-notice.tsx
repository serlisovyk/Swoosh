'use client'

import { useId } from 'react'
import { Button, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { useCookieNotice } from '../../hooks/use-cookie-notice'
import { NavLink } from '../nav-link'
import styles from './cookie-notice.module.css'

export function CookieNotice() {
  const titleId = useId()
  const { isShown, close } = useCookieNotice()

  if (!isShown) {
    return null
  }

  return (
    <section aria-labelledby={titleId} className={styles.notice}>
      <div className={styles.content}>
        <div>
          <Heading level={2} id={titleId} className={styles.title}>
            This site uses cookies
          </Heading>
          <p className={styles.text}>
            We use only the cookies that the site needs to work.{' '}
            <NavLink href={ROUTES.PRIVACY} className={styles.link}>
              Learn more
            </NavLink>
          </p>
        </div>
        <Button variant="outline" onClick={close} className={styles.button}>
          Accept and close
        </Button>
      </div>
    </section>
  )
}
