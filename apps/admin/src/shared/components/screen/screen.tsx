import type { ScreenProps } from '../../types'
import { Page } from '../page'
import styles from './screen.module.css'

export function Screen({ heading, children }: ScreenProps) {
  return (
    <main className={styles.screen}>
      <Page heading={heading} className={styles.heading}>
        {children}
      </Page>
    </main>
  )
}
