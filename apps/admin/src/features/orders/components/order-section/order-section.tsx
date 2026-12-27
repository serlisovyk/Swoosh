import { useId } from 'react'
import { Heading } from '@swoosh/ui'
import type { OrderSectionProps } from '../../types'
import styles from './order-section.module.css'

export function OrderSection({ title, children }: OrderSectionProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className={styles.section}>
      <Heading level={2} id={titleId} className={styles.title}>
        {title}
      </Heading>
      {children}
    </section>
  )
}
