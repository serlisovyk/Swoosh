import { SetMetadata } from '@nestjs/common'
import type { UserRole } from './users.enums'
import { ROLES_KEY } from './users.constants'

export function Roles(...roles: UserRole[]): MethodDecorator {
  return SetMetadata(ROLES_KEY, roles)
}
