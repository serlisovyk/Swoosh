import type { PropsWithChildren } from 'react'
import styles from './page-shell.module.css'

export function PageShell({ children }: PropsWithChildren) {
  const mainContentId = 'main-content'

  return (
    <div className={styles.shell}>
      <a href={`#${mainContentId}`} className={styles.skipLink}>
        Skip to content
      </a>
      <main id={mainContentId} tabIndex={-1} className={styles.main}>
        {children}
      </main>
    </div>
  )
}
