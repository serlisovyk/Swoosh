import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type { DatabaseService } from '@/common/database'

export async function resetDatabase({ db }: DatabaseService): Promise<void> {
  await db.$client.query(`
    drop schema if exists public, drizzle, pgboss cascade;
    create schema public;
  `)

  await migrate(db, { migrationsFolder: 'drizzle' })
}
