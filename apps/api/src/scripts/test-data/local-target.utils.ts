import { Client } from 'pg'
import {
  BRACKETS_PATTERN,
  DATABASE_REFUSAL,
  LOCAL_HOSTS,
  LOCAL_NODE_ENVS,
  NODE_ENV_REFUSAL,
  STORAGE_REFUSAL,
} from './local-target.constants'
import type { LocalTarget } from './local-target.types'

function isLocal(host: string): boolean {
  return LOCAL_HOSTS.includes(host.replace(BRACKETS_PATTERN, ''))
}

function isLocalDatabase(connectionString: string): boolean {
  const { host } = new Client({ connectionString })

  return isLocal(host)
}

export function findRefusal({
  nodeEnv,
  databaseUrl,
  storageEndpoint,
}: LocalTarget): string | undefined {
  if (!nodeEnv || !LOCAL_NODE_ENVS.includes(nodeEnv)) return NODE_ENV_REFUSAL

  if (!databaseUrl || !isLocalDatabase(databaseUrl)) return DATABASE_REFUSAL

  const storageUrl = URL.parse(storageEndpoint ?? '')

  if (!storageUrl || !isLocal(storageUrl.hostname)) return STORAGE_REFUSAL

  return
}
