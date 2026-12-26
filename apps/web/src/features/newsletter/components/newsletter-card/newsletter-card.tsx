import { Heading } from '@swoosh/ui'
import { NewsletterForm } from '../newsletter-form'
import styles from './newsletter-card.module.css'

export function NewsletterCard() {
  return (
    <section className={styles.card}>
      <Heading level={2} className={styles.title}>
        Subscribe to the newsletter
      </Heading>
      <p className={styles.text}>
        Regular discounts and special offers, and the news of the shop.
      </p>
      <NewsletterForm isLight />
    </section>
  )
}
