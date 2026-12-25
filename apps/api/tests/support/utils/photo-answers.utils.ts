import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'

export async function findFileStates(app: INestApplication): Promise<unknown> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ id: string; state: string }>(
      'select id, state from files',
    )

  return Object.fromEntries(rows.map(({ id, state }) => [id, state]))
}
