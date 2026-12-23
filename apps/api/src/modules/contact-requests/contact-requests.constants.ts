import { minutes } from '@nestjs/throttler'

export const CREATE_CONTACT_REQUEST_LIMIT = { limit: 5, ttl: minutes(5) }

export const CONTACT_REQUEST_NOT_FOUND_MESSAGE = 'Contact request not found'
