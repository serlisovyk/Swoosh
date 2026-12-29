import type { PropsWithChildren } from 'react'
import styles from './record-text.module.css'

export function RecordText({ children }: PropsWithChildren) {
  return <p className={styles.text}>{children}</p>
}
