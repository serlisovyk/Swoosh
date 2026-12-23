import { pgEnum } from 'drizzle-orm/pg-core'
import { PHOTO_STATE } from './photos.constants'

export const photoState = pgEnum('photo_state', PHOTO_STATE)
