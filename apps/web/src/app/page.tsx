import Link from 'next/link'
import { SHOP_NAME } from '@swoosh/shared'
import { ButtonLink } from '@swoosh/ui'
import styles from './page.module.css'

export default function HomePage() {
  return (
    <main className={styles.page}>
      <h1>{SHOP_NAME}</h1>
      <ButtonLink as={Link} href="/" variant="orange" icon="arrow-right">
        Go to the home page
      </ButtonLink>
    </main>
  )
}
