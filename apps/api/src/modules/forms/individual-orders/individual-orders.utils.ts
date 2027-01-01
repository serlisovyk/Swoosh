import type { SQL } from 'drizzle-orm'
import { toSearchFilter } from '@/modules/forms/requests'
import { individualOrders } from './individual-orders.tables'

export function toFoundBy(search?: string | null): SQL | undefined {
  const { name, email, phone } = individualOrders

  return toSearchFilter([name, email, phone], search)
}
