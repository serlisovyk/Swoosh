import type { FieldLinesProps } from '../../types'
import styles from './field-lines.module.css'

export function FieldLines({ id, codeText, lengthLine }: FieldLinesProps) {
  return (
    <div id={id} className={styles.lines}>
      <p>Empty means: {codeText}</p>
      <p>{lengthLine}</p>
    </div>
  )
}
