import { SHOP_NAME } from '@swoosh/shared'
import styles from './page.module.css'

export default function HomePage() {
  return (
    <main className={styles.page}>
      <h1>{SHOP_NAME}</h1>
    </main>
  )
}
