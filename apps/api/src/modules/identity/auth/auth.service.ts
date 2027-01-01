import { Injectable, Logger, UnauthorizedException } from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { TelegramService } from '@/common/telegram'
import { ValidationException } from '@/common/validation'
import {
  UsersService,
  USER_ROLE,
  type NewAccount,
  type NewUserInput,
  type User,
} from '@/modules/identity/users'
import { createToken, hashToken } from '@/shared/utils'
import { EmailConfirmationService } from './email-confirmation.service'
import { AuthRepository } from './auth.repository'
import type { ChangePasswordInput, LoginInput } from './auth.input'
import {
  EXPIRED_CLEANUP_CRON,
  EXPIRED_SESSIONS_JOB,
  EXPIRED_TOKENS_JOB,
  SESSION_LIFETIME_MS,
  WRONG_CREDENTIALS_MESSAGE,
  WRONG_CURRENT_PASSWORD,
} from './auth.constants'
import type { SignIn } from './auth.types'

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name)

  constructor(
    private readonly usersService: UsersService,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly authRepository: AuthRepository,
    private readonly databaseService: DatabaseService,
    private readonly telegramService: TelegramService,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: EXPIRED_SESSIONS_JOB,
      cron: EXPIRED_CLEANUP_CRON,
      handle: () => authRepository.deleteExpiredSessions(new Date()),
    })

    jobsService.register({
      name: EXPIRED_TOKENS_JOB,
      cron: EXPIRED_CLEANUP_CRON,
      handle: () => authRepository.deleteExpiredOneTimeTokens(new Date()),
    })
  }

  async register(input: NewUserInput): Promise<SignIn> {
    const signIn = await this.databaseService.db.transaction(
      async (transaction) => {
        const user = await this.usersService.create(
          input,
          USER_ROLE.USER,
          transaction,
        )

        return this.openSession(user, transaction)
      },
    )

    await this.queueConfirmationLetter(signIn.user.id)

    await this.queueRegistrationMessage()

    return signIn
  }

  async openAccount(
    account: NewAccount,
    transaction: Transaction,
  ): Promise<string | undefined> {
    const user = await this.usersService.createIfEmailFree(account, transaction)

    if (!user) return

    const { id: userId } = user

    await this.emailConfirmationService.requestLink(userId, transaction)

    return userId
  }

  async login({ email, password }: LoginInput): Promise<SignIn> {
    const account = await this.usersService.findByPassword(email, password)

    if (!account) throw new UnauthorizedException(WRONG_CREDENTIALS_MESSAGE)

    const { passwordHash, ...user } = account
    const { id: userId } = user

    return this.databaseService.db.transaction(async (transaction) => {
      const lockedId = await this.usersService.lockIdByEmail(
        user.email,
        'no key update',
        transaction,
      )

      const isCurrent = await this.usersService.lockPasswordHash(
        userId,
        passwordHash,
        transaction,
      )

      if (lockedId !== userId || !isCurrent) {
        throw new UnauthorizedException(WRONG_CREDENTIALS_MESSAGE)
      }

      return this.openSession(user, transaction)
    })
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return

    await this.authRepository.deleteSession(hashToken(token))
  }

  async changePassword(
    { email }: User,
    { currentPassword, password }: ChangePasswordInput,
    token: string | undefined,
  ): Promise<void> {
    if (!token) throw new UnauthorizedException()

    const user = await this.usersService.findByPassword(email, currentPassword)

    if (!user) throw new ValidationException(WRONG_CURRENT_PASSWORD)

    const { id: userId, passwordHash } = user

    await this.databaseService.db.transaction(async (transaction) => {
      const isCurrent = await this.usersService.lockPasswordHash(
        userId,
        passwordHash,
        transaction,
      )

      if (!isCurrent) throw new ValidationException(WRONG_CURRENT_PASSWORD)

      await this.usersService.setPassword(userId, password, transaction)

      await this.authRepository.deleteOtherSessions(
        userId,
        hashToken(token),
        transaction,
      )
    })
  }

  async endAccess(userId: string, transaction: Transaction): Promise<void> {
    await this.authRepository.deleteUserSessions(userId, transaction)

    await this.authRepository.deleteUserOneTimeTokens(userId, transaction)
  }

  async findSessionUser(token: string | undefined): Promise<User | undefined> {
    if (!token) return

    const userId = await this.authRepository.findSessionUserId(
      hashToken(token),
      new Date(),
    )

    if (!userId) return

    return this.usersService.findById(userId)
  }

  private async queueConfirmationLetter(userId: string): Promise<void> {
    try {
      await this.emailConfirmationService.requestLink(userId)
    } catch (error) {
      this.logger.error('The confirmation letter was not queued', error)
    }
  }

  private async queueRegistrationMessage(): Promise<void> {
    try {
      await this.telegramService.sendRegistration()
    } catch (error) {
      this.logger.error('The registration message was not queued', error)
    }
  }

  private async openSession(
    user: User,
    transaction: Transaction,
  ): Promise<SignIn> {
    const token = createToken()
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS)

    await this.authRepository.insertSession(
      { tokenHash: hashToken(token), userId: user.id, expiresAt },
      transaction,
    )

    return { user, token }
  }
}
