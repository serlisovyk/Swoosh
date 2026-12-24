import { ConflictException } from '@nestjs/common'
import { toDatabaseError } from '@/common/database'
import {
  CATEGORY_IN_USE_MESSAGE,
  FOREIGN_KEY_VIOLATION,
} from './categories.constants'

export function rethrowAsCategoryInUse(error: unknown): never {
  const code = toDatabaseError(error)?.code

  if (code !== FOREIGN_KEY_VIOLATION) throw error

  throw new ConflictException(CATEGORY_IN_USE_MESSAGE)
}
