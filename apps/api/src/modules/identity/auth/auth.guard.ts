import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { GqlExecutionContext } from '@nestjs/graphql'
import { IS_PUBLIC_KEY, IS_USER_OPTIONAL_KEY } from '@/common/access'
import { ROLES_KEY, type UserRole } from '@/modules/identity/users'
import type { GraphqlContext } from '@/shared/types'
import { AuthService } from './auth.service'
import { readSessionToken } from './auth.utils'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const operation = context.getHandler()

    const isPublic = this.reflector.get<boolean | undefined>(
      IS_PUBLIC_KEY,
      operation,
    )

    const isUserOptional = this.reflector.get<boolean | undefined>(
      IS_USER_OPTIONAL_KEY,
      operation,
    )

    const roles = this.reflector.get<UserRole[] | undefined>(
      ROLES_KEY,
      operation,
    )

    const isOpen = isPublic && !roles

    if (isOpen && !isUserOptional) return true

    const { req } =
      GqlExecutionContext.create(context).getContext<GraphqlContext>()

    const token = readSessionToken(req.headers.cookie)
    const user = token && (await this.authService.findSessionUser(token))

    if (!user && isOpen) return true

    if (!user) throw new UnauthorizedException()

    const isForbidden = roles && !roles.includes(user.role)

    if (isForbidden) throw new ForbiddenException()

    req.user = user

    return true
  }
}
