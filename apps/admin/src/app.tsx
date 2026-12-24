import { SHOP_NAME } from '@swoosh/shared'
import { ButtonLink, Heading } from '@swoosh/ui'
import styles from './app.module.css'

export function App() {
  return (
    <main className={styles.page}>
      <title>{SHOP_NAME}</title>
      <Heading level={1}>{SHOP_NAME}</Heading>
      <ButtonLink href="/" variant="orange" icon="arrow-right">
        Go to the home page
      </ButtonLink>
    </main>
  )
}
