import { seconds } from '@/shared/utils'

export const DATABASE_CONNECTION_TIMEOUT_MS = seconds(5)

export const DATABASE_QUERY_TIMEOUT_MS = seconds(5)

export const SNAPSHOT_READ = {
  isolationLevel: 'repeatable read',
  accessMode: 'read only',
} as const
