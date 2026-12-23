import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { Pool } from 'pg'

export interface Database extends NodePgDatabase {
  $client: Pool
}

export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]
