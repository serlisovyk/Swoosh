import { Heading } from '@swoosh/ui'
import type { SectionTitleProps } from '../../types'
import styles from './section-title.module.css'

export function SectionTitle({ title }: SectionTitleProps) {
  return (
    <Heading level={2} className={styles.title}>
      {title}
    </Heading>
  )
}
