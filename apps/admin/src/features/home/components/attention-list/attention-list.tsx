import { useRef } from 'react'
import { LoadFailure, Spinner } from '@swoosh/ui'
import { useAttentionLines } from '../../hooks'
import {
  ATTENTION_HEADING_ID,
  ATTENTION_TITLE,
  NOTHING_WAITS_TEXT,
} from '../../constants'
import { SectionHeading } from '../section-heading'
import { AttentionLineItem } from './attention-line-item'
import styles from './attention-list.module.css'

export function AttentionList() {
  const sectionRef = useRef<HTMLElement>(null)

  const { lines, isFirstLoad, isClear, errorMessage, retry } =
    useAttentionLines()

  async function handleRetry() {
    sectionRef.current?.focus()
    await retry()
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby={ATTENTION_HEADING_ID}
      tabIndex={-1}
      className={styles.attention}
    >
      <SectionHeading id={ATTENTION_HEADING_ID}>
        {ATTENTION_TITLE}
      </SectionHeading>
      {errorMessage && (
        <LoadFailure message={errorMessage} onRetry={handleRetry} />
      )}
      {isFirstLoad && <Spinner />}
      {isClear && <p>{NOTHING_WAITS_TEXT}</p>}
      {lines.length > 0 && (
        <ul className={styles.lines}>
          {lines.map((line) => (
            <AttentionLineItem key={line.countKey} line={line} />
          ))}
        </ul>
      )}
    </section>
  )
}
