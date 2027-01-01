import { Heading } from '@swoosh/ui'
import type { SectionHeadingProps } from '../../types'
import styles from './section-heading.module.css'

export function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <Heading level={2} id={id} className={styles.heading}>
      {children}
    </Heading>
  )
}
