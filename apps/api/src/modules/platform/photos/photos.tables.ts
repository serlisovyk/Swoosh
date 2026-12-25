import { pgEnum } from 'drizzle-orm/pg-core'
import { PHOTO_STATE } from './photos.enums'

export const photoState = pgEnum('photo_state', PHOTO_STATE)
