import { SHOP_NAME } from '@swoosh/shared'
import styles from './app.module.css'

export function App() {
  return (
    <main className={styles.page}>
      <title>{SHOP_NAME}</title>
      <h1>{SHOP_NAME}</h1>
    </main>
  )
}
