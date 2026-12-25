import { setTimeout } from 'node:timers/promises'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type { DatabaseService } from '@/common/database'
import { LOCK_CHECK_INTERVAL_MS, LOCK_CHECK_LIMIT } from './database.constants'

export function startWhileUsersAreReadOnly(
  database: DatabaseService,
  ...writes: (() => Promise<unknown>)[]
): Promise<PromiseSettledResult<unknown>[]> {
  return startWhileLocked(database, 'lock table users in share mode', ...writes)
}

export async function startWhileLocked<T>(
  { db }: DatabaseService,
  lockQuery: string,
  ...writes: (() => Promise<T>)[]
): Promise<PromiseSettledResult<T>[]> {
  const holder = await db.$client.connect()

  await holder.query(`begin; ${lockQuery}`)

  const results = Promise.allSettled(writes.map((write) => write()))

  try {
    await waitForLockWaits(db, writes.length)
  } finally {
    await holder.query('commit')

    holder.release()
  }

  return results
}

export async function startInTurnWhileLocked<T>(
  { db }: DatabaseService,
  lockQuery: string,
  ...writes: (() => Promise<T>)[]
): Promise<PromiseSettledResult<T>[]> {
  const holder = await db.$client.connect()

  await holder.query(`begin; ${lockQuery}`)

  const started: Promise<T>[] = []

  try {
    for (const write of writes) {
      started.push(write())

      await waitForLockWaits(db, started.length)
    }
  } finally {
    await holder.query('commit')

    holder.release()
  }

  return Promise.allSettled(started)
}

export async function waitForLockWaits(
  db: DatabaseService['db'],
  count: number,
): Promise<void> {
  for (let check = 0; check < LOCK_CHECK_LIMIT; check += 1) {
    const { rowCount } = await db.$client.query(
      "select from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
    )

    if (rowCount === count) return

    await setTimeout(LOCK_CHECK_INTERVAL_MS)
  }

  throw new Error('The writes do not wait for the lock')
}

export async function resetDatabase({ db }: DatabaseService): Promise<void> {
  await db.$client.query(`
    drop schema if exists public, drizzle, pgboss cascade;
    create schema public;
  `)

  await migrate(db, { migrationsFolder: 'drizzle' })
}

export async function queryRows<T extends object>(
  { db }: DatabaseService,
  text: string,
): Promise<T[]> {
  const { rows } = await db.$client.query<T>(text)

  return rows
}
