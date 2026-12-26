import { Heading, Icon } from '@swoosh/ui'
import styles from './contact-sent.module.css'

export function ContactSent() {
  return (
    <div className={styles.card}>
      <span className={styles.icon}>
        <Icon name="check" />
      </span>
      <Heading level={3}>Thank you!</Heading>
      <output className={styles.text}>
        We have received your message and will answer it by email soon.
      </output>
    </div>
  )
}
