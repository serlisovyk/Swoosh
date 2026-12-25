import { toSeconds, minutes } from '@/shared/utils'

export const JOB_QUEUE_OPTIONS = {
  retryLimit: 2,
  retryDelay: toSeconds(minutes(1)),
  retryBackoff: true,
}

export const START_ATTEMPTS = 1_000_000
