import type { SQL } from 'drizzle-orm'
import { toSearchFilter } from '@/modules/forms/requests'
import { contactRequests } from './contact-requests.tables'

export function toFoundBy(search?: string | null): SQL | undefined {
  const { name, email } = contactRequests

  return toSearchFilter([name, email], search)
}
