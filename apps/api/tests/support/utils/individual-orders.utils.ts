import type { DatabaseService } from '@/common/database'

export async function readIndividualOrders({
  db,
}: DatabaseService): Promise<unknown[]> {
  const { rows } = await db.$client.query<object>(
    'select name, phone, email, message, status from individual_orders',
  )

  return rows
}
