import Link from 'next/link'
import { SHOP_NAME } from '@swoosh/shared'
import { ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import styles from './home-screen.module.css'

export function HomeScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={1}>{SHOP_NAME}</Heading>
      <ButtonLink
        as={Link}
        href={ROUTES.HOME}
        variant="orange"
        icon="arrow-right"
      >
        Go to the home page
      </ButtonLink>
    </div>
  )
}
