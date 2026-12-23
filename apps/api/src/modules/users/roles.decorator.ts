import { SetMetadata } from '@nestjs/common'
import { ROLES_KEY } from './users.constants'
import type { UserRole } from './users.types'

export function Roles(...roles: UserRole[]): MethodDecorator {
  return SetMetadata(ROLES_KEY, roles)
}
