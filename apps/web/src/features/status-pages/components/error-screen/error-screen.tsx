import Link from 'next/link'
import { Button, ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { ErrorScreenProps } from '../../types'
import styles from './error-screen.module.css'

export function ErrorScreen({ onRetry }: ErrorScreenProps) {
  return (
    <div className={styles.screen}>
      <Heading level={1} isUppercase>
        Something went wrong
      </Heading>
      <p className={styles.text}>
        The page could not be shown. Try again, or go back to the home page.
      </p>
      <div className={styles.actions}>
        <Button onClick={() => onRetry()}>Try again</Button>
        <ButtonLink as={Link} href={ROUTES.HOME} variant="outline">
          Home page
        </ButtonLink>
      </div>
    </div>
  )
}
