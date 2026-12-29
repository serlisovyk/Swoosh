import type { RecordViewProps } from '../../types'
import { BackLink } from './back-link'
import styles from './record-view.module.css'

export function RecordView({ ref, children, ...backLink }: RecordViewProps) {
  return (
    <div ref={ref} tabIndex={-1} className={styles.view}>
      <BackLink {...backLink} />
      {children}
    </div>
  )
}
