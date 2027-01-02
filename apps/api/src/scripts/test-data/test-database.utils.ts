import { Client } from 'pg'
import { findRefusal } from './local-target.utils'
import {
  SERVER_DATABASE_PATH,
  TEST_DATABASE,
  TEST_DATABASE_REFUSAL,
} from './test-database.constants'
import type { LocalTarget } from './local-target.types'

export function findTestDataRefusal(target: LocalTarget): string | undefined {
  const refusal = findRefusal(target)

  if (refusal) return refusal

  const { database } = new Client({ connectionString: target.databaseUrl })

  if (database !== TEST_DATABASE) return TEST_DATABASE_REFUSAL

  return
}

export async function recreateTestDatabase(databaseUrl: string): Promise<void> {
  const serverUrl = new URL(databaseUrl)
  serverUrl.pathname = SERVER_DATABASE_PATH

  const server = new Client({ connectionString: serverUrl.href })
  await server.connect()

  try {
    await server.query(`drop database if exists ${TEST_DATABASE} with (force)`)
    await server.query(`create database ${TEST_DATABASE}`)
  } finally {
    await server.end()
  }
}
