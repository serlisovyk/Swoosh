import { registerEnumType } from '@nestjs/graphql'

export const PHOTO_STATE = {
  PENDING: 'PENDING',
  READY: 'READY',
  FAILED: 'FAILED',
} as const

export type PhotoState = (typeof PHOTO_STATE)[keyof typeof PHOTO_STATE]

registerEnumType(PHOTO_STATE, { name: 'PhotoState' })
