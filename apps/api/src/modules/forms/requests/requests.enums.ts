import { registerEnumType } from '@nestjs/graphql'

export const REQUEST_STATUS = {
  NEW: 'NEW',
  IN_PROGRESS: 'IN_PROGRESS',
  CONTACTED: 'CONTACTED',
  COMPLETED: 'COMPLETED',
  SPAM: 'SPAM',
  ARCHIVED: 'ARCHIVED',
} as const

export type RequestStatus = (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS]

registerEnumType(REQUEST_STATUS, {
  name: 'RequestStatus',
  description:
    'Where the work on a request for an individual order or on a message of the contact form stands',
})
