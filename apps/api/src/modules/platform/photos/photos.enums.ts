import { registerEnumType } from '@nestjs/graphql'

export const PHOTO_STATE = {
  PENDING: 'PENDING',
  READY: 'READY',
  FAILED: 'FAILED',
} as const

export type PhotoState = (typeof PHOTO_STATE)[keyof typeof PHOTO_STATE]

registerEnumType(PHOTO_STATE, {
  name: 'PhotoState',
  description: 'Whether the copies of a photo are made',
  valuesMap: {
    PENDING: { description: 'The copies are not made yet' },
    READY: { description: 'The copies are made' },
    FAILED: { description: 'The file could not be processed as a picture' },
  },
})
