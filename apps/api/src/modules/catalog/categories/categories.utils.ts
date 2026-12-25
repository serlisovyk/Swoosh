import { ConflictException } from '@nestjs/common'
import { toDatabaseError } from '@/common/database'
import { FOREIGN_KEY_VIOLATION } from './categories.constants'

export function rethrowAsCategoryInUse(error: unknown): never {
  const code = toDatabaseError(error)?.code

  if (code !== FOREIGN_KEY_VIOLATION) throw error

  throw new ConflictException('The category has products')
}
