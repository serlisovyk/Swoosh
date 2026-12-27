import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import type { ScreenProps } from '../../types'
import styles from './screen.module.css'

export function Screen({ heading, children }: ScreenProps) {
  const title = `${heading} | ${SHOP_NAME}`

  return (
    <main className={styles.screen}>
      <title>{title}</title>
      <Heading level={1} className={styles.heading}>
        {heading}
      </Heading>
      {children}
    </main>
  )
}
