import { Select } from '@swoosh/ui'
import { SearchField } from '@/shared/list'
import {
  DELIVERY_OPTIONS,
  PAYMENT_OPTIONS,
  SORT_OPTIONS,
} from '../../../constants'
import type { OrderToolbarProps } from '../../../types'
import styles from '@/shared/list/styles/toolbar.module.css'

export function OrderToolbar({
  address,
  searchRef,
  isGuest,
  onChange,
  onSearch,
}: OrderToolbarProps) {
  const { search, payment, delivery, sort } = address

  const placeholder = isGuest ? 'Order number' : 'Number, name, email or phone'

  return (
    <div className={styles.toolbar}>
      <SearchField
        ref={searchRef}
        label="Search"
        placeholder={placeholder}
        value={search}
        onSearch={onSearch}
        className={styles.search}
      />
      <Select
        label="Payment"
        options={PAYMENT_OPTIONS}
        value={payment}
        onValueChange={(value) => onChange({ payment: value })}
        className={styles.filter}
      />
      <Select
        label="Delivery"
        options={DELIVERY_OPTIONS}
        value={delivery}
        onValueChange={(value) => onChange({ delivery: value })}
        className={styles.filter}
      />
      <Select
        label="Sort"
        options={SORT_OPTIONS}
        value={sort}
        onValueChange={(value) => onChange({ sort: value })}
        className={styles.sort}
      />
    </div>
  )
}
