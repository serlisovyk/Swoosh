import { Heading, Icon } from '@swoosh/ui'
import type { ThankYouCardProps } from '../../types'
import styles from './thank-you-card.module.css'

export function ThankYouCard({ text }: ThankYouCardProps) {
  return (
    <div ref={(card) => card?.focus()} tabIndex={-1} className={styles.card}>
      <span className={styles.icon}>
        <Icon name="check" />
      </span>
      <Heading level={3}>Thank you!</Heading>
      <output className={styles.text}>{text}</output>
    </div>
  )
}
