import { useId } from 'react'
import { Heading } from '@swoosh/ui'
import type { RecordSectionProps } from '../../types'
import styles from './record-section.module.css'

export function RecordSection({ title, children }: RecordSectionProps) {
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
