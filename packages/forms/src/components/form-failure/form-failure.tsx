import type { PropsWithChildren } from 'react'
import styles from './form-failure.module.css'

export function FormFailure({ children }: PropsWithChildren) {
  return (
    <p className={styles.failure} role="alert">
      {children}
    </p>
  )
}
