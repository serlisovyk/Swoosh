import { Injectable } from '@nestjs/common'
import {
  UsersService,
  USER_ROLE,
  type NewUserInput,
  type User,
} from '@/modules/users'
import { AuthRepository } from './auth.repository'
import { createSessionToken, hashSessionToken } from './auth.utils'
import { SESSION_LIFETIME_SECONDS } from './auth.constants'
import type { SignIn } from './auth.types'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
  ) {}

  async register(input: NewUserInput): Promise<SignIn> {
    const user = await this.usersService.create(input, USER_ROLE.USER)

    return this.openSession(user)
  }

  async findSessionUser(token: string): Promise<User | undefined> {
    const userId = await this.authRepository.findSessionUserId(
      hashSessionToken(token),
      new Date(),
    )

    if (!userId) return

    return this.usersService.findById(userId)
  }

  private async openSession(user: User): Promise<SignIn> {
    const token = createSessionToken()
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_SECONDS * 1000)

    await this.authRepository.insertSession({
      tokenHash: hashSessionToken(token),
      userId: user.id,
      expiresAt,
    })

    return { user, token }
  }
}
