import { useRef } from 'react'
import { ROUTES } from '@/shared/config'
import { RecordNotFound, RecordPending, RecordView } from '@/shared/record'
import { useCustomerQuery } from '../../queries'
import type { CustomerViewProps } from '../../types'
import { CustomerContent } from './customer-content'

export function CustomerView({ id }: CustomerViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)

  const { customer, isNotFound, errorMessage, retry } = useCustomerQuery(id)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) {
    return (
      <RecordNotFound
        heading="Customer not found"
        href={ROUTES.CUSTOMERS}
        linkLabel="Go to customers"
      />
    )
  }

  return (
    <RecordView
      ref={viewRef}
      listPath={ROUTES.CUSTOMERS}
      label="Back to customers"
    >
      {customer && <CustomerContent customer={customer} />}
      {!customer && (
        <RecordPending
          heading="Customer"
          errorMessage={errorMessage}
          onRetry={handleRetry}
        />
      )}
    </RecordView>
  )
}
