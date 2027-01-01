import { NODE_ENV } from '@/common/config'

export const NODE_ENV_REFUSAL = 'NODE_ENV must be development or test'

export const DATABASE_REFUSAL = 'the database of DATABASE_URL must be local'

export const STORAGE_REFUSAL = 'S3_ENDPOINT must name a local storage'

export const BRACKETS_PATTERN = /^\[|\]$/g

export const LOCAL_NODE_ENVS: string[] = [NODE_ENV.DEVELOPMENT, NODE_ENV.TEST]

export const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1']
