import { Heading } from '@swoosh/ui'
import { ORDER_CONDITIONS } from '../../../constants'
import styles from './order-conditions.module.css'

export function OrderConditions() {
  return (
    <section className={styles.conditions}>
      <Heading level={2} className={styles.title}>
        How it works:
      </Heading>
      <ol className={styles.list}>
        {ORDER_CONDITIONS.map(({ title, text }) => (
          <li key={title} className={styles.condition}>
            <p>
              <strong>{title}:</strong> {text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
