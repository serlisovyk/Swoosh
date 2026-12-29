import { ConflictException } from '@nestjs/common'
import { toDatabaseError } from '@/common/database'
import type { Category } from './categories.models'
import { FOREIGN_KEY_VIOLATION } from './categories.constants'

export function toMovedList(
  ordered: Category[],
  from: number,
  to: number,
): Category[] {
  const moved = ordered.toSpliced(from, 1)

  moved.splice(to, 0, ...ordered.slice(from, from + 1))

  return moved.map(({ id, name, slug }, index) => ({
    id,
    name,
    slug,
    position: index + 1,
  }))
}

export function rethrowAsCategoryInUse(error: unknown): never {
  const code = toDatabaseError(error)?.code

  if (code !== FOREIGN_KEY_VIOLATION) throw error

  throw new ConflictException('The category has products')
}
