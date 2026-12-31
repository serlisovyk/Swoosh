import { useRef } from 'react'
import { Heading, LoadFailure, Table } from '@swoosh/ui'
import type { StaffTableRow, TitledTableProps } from '../../types'
import styles from './titled-table.module.css'

export function TitledTable<Row extends StaffTableRow>({
  title,
  resultsId,
  columns,
  rows,
  isLoading,
  errorMessage,
  onRetry,
  children,
}: TitledTableProps<Row>) {
  const resultsRef = useRef<HTMLElement>(null)

  async function handleRetry() {
    resultsRef.current?.focus()
    await onRetry()
  }

  return (
    <div className={styles.block}>
      <Heading level={2} className={styles.title}>
        {title}
      </Heading>
      <section
        ref={resultsRef}
        id={resultsId}
        aria-label={title}
        tabIndex={-1}
        className={styles.results}
      >
        <Table
          aria-label={title}
          columns={columns}
          rows={rows}
          isLoading={isLoading}
          notice={
            errorMessage && (
              <LoadFailure message={errorMessage} onRetry={handleRetry} />
            )
          }
        />
      </section>
      {children}
    </div>
  )
}
