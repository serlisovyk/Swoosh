import { pgEnum } from 'drizzle-orm/pg-core'
import { REQUEST_STATUS } from './requests.enums'

export const requestStatus = pgEnum('request_status', REQUEST_STATUS)
