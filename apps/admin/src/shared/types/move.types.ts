import type { MOVE_DIRECTION } from '../constants'

export type MoveDirection = (typeof MOVE_DIRECTION)[keyof typeof MOVE_DIRECTION]

export interface MovedButton {
  id: string
  direction: MoveDirection
  place: number
  count: number
}
