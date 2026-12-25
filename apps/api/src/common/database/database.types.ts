import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { Pool } from 'pg'

export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

export interface Database extends NodePgDatabase {
  $client: Pool
}
