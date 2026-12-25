import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { registerCustomer } from './account.utils'
import { setRole } from './products.utils'

export async function signInAs(
  app: INestApplication,
  role: string,
): Promise<string> {
  const cookie = await registerCustomer(app, 'staff@example.com', 'secret123')

  await setRole(app, role)

  return cookie
}

export async function readIdByName(
  { db }: DatabaseService,
  table: string,
  name: string,
): Promise<string> {
  const { rows } = await db.$client.query<{ id: string }>(
    `select id from ${table} where name = $1`,
    [name],
  )

  const [row] = rows

  if (!row) throw new Error('The request is not there')

  return row.id
}
