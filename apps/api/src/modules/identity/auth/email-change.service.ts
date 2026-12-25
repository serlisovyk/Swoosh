import { Injectable, UnauthorizedException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { ValidationException } from '@/common/validation'
import { UsersService, type User } from '@/modules/identity/users'
import { createToken, hashToken, seconds } from '@/shared/utils'
import { AuthRepository } from './auth.repository'
import type {
  ConfirmEmailChangeInput,
  RequestEmailChangeInput,
} from './auth.input'
import {
  EMAIL_CHANGE_LIFETIME_SECONDS,
  TOKEN_PURPOSE,
  WRONG_CURRENT_PASSWORD,
} from './auth.constants'

@Injectable()
export class EmailChangeService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly emailService: EmailService,
    private readonly databaseService: DatabaseService,
  ) {}

  async requestChange(
    { email }: User,
    { email: newEmail, currentPassword }: RequestEmailChangeInput,
  ): Promise<void> {
    const user = await this.usersService.findByPassword(email, currentPassword)

    if (!user) throw new ValidationException(WRONG_CURRENT_PASSWORD)

    if (newEmail === email) {
      throw new ValidationException({ email: FIELD_ERROR_CODE.INVALID })
    }

    const ownerId = await this.usersService.findIdByEmail(newEmail)

    if (ownerId) {
      throw new ValidationException({ email: FIELD_ERROR_CODE.TAKEN })
    }

    const { id: userId, passwordHash } = user

    const token = createToken()
    const expiresAt = new Date(
      Date.now() + seconds(EMAIL_CHANGE_LIFETIME_SECONDS),
    )

    await this.databaseService.db.transaction(async (transaction) => {
      const isCurrent = await this.usersService.lockPasswordHash(
        userId,
        passwordHash,
        transaction,
      )

      if (!isCurrent) throw new ValidationException(WRONG_CURRENT_PASSWORD)

      await this.authRepository.saveOneTimeToken(
        {
          userId,
          purpose: TOKEN_PURPOSE.EMAIL_CHANGE,
          tokenHash: hashToken(token),
          newEmail,
          expiresAt,
        },
        transaction,
      )

      await this.emailService.sendEmailChange(
        { to: newEmail, token },
        transaction,
      )
    })
  }

  async confirmChange(
    { id: userId, email }: User,
    { token }: ConfirmEmailChangeInput,
    sessionToken: string | undefined,
  ): Promise<void> {
    if (!sessionToken) throw new UnauthorizedException()

    const sessionHash = hashToken(sessionToken)

    await this.databaseService.db.transaction(async (transaction) => {
      const lockedId = await this.usersService.lockIdByEmail(
        email,
        'update',
        transaction,
      )

      const sessionUserId = await this.authRepository.findSessionUserId(
        sessionHash,
        new Date(),
        transaction,
      )

      if (sessionUserId !== userId) throw new UnauthorizedException()

      const taken = await this.authRepository.takeOneTimeToken(
        hashToken(token),
        TOKEN_PURPOSE.EMAIL_CHANGE,
        new Date(),
        transaction,
      )

      if (lockedId !== userId || taken?.userId !== userId || !taken.newEmail) {
        throw new ValidationException({ token: FIELD_ERROR_CODE.INVALID })
      }

      await this.usersService.changeEmail(userId, taken.newEmail, transaction)

      await this.authRepository.deleteUserOneTimeTokens(userId, transaction)

      await this.authRepository.deleteOtherSessions(
        userId,
        sessionHash,
        transaction,
      )

      await this.emailService.sendEmailChanged({ to: email }, transaction)
    })
  }
}
