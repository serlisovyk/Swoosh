import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { JobsService } from '@/common/jobs'
import { ValidationException } from '@/common/validation'
import { UsersService } from '@/modules/identity/users'
import { createToken, hashToken, seconds } from '@/shared/utils'
import { AuthRepository } from './auth.repository'
import { PasswordResetJobData, type ResetPasswordInput } from './auth.input'
import {
  PASSWORD_RESET_JOB,
  PASSWORD_RESET_LIFETIME_SECONDS,
  TOKEN_PURPOSE,
} from './auth.constants'

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly emailService: EmailService,
    private readonly databaseService: DatabaseService,
    private readonly jobsService: JobsService,
  ) {
    jobsService.register({
      name: PASSWORD_RESET_JOB,
      data: PasswordResetJobData,
      handle: ({ email }) => this.sendLink(email),
    })
  }

  async requestLink(email: string): Promise<void> {
    await this.jobsService.add(PASSWORD_RESET_JOB, { email })
  }

  async resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
    const tokenHash = hashToken(token)

    await this.databaseService.db.transaction(async (transaction) => {
      const ownerId = await this.authRepository.findOneTimeTokenUserId(
        tokenHash,
        transaction,
      )

      if (ownerId) await this.usersService.lockById(ownerId, transaction)

      const taken = await this.authRepository.takeOneTimeToken(
        tokenHash,
        TOKEN_PURPOSE.PASSWORD_RESET,
        new Date(),
        transaction,
      )

      if (!taken) {
        throw new ValidationException({ token: FIELD_ERROR_CODE.INVALID })
      }

      const { userId } = taken

      await this.usersService.setPassword(userId, password, transaction)

      await this.authRepository.deleteUserSessions(userId, transaction)
    })
  }

  private async sendLink(email: string): Promise<void> {
    const token = createToken()
    const expiresAt = new Date(
      Date.now() + seconds(PASSWORD_RESET_LIFETIME_SECONDS),
    )

    await this.databaseService.db.transaction(async (transaction) => {
      const userId = await this.usersService.lockIdByEmail(
        email,
        'key share',
        transaction,
      )

      if (!userId) return

      await this.authRepository.saveOneTimeToken(
        {
          userId,
          purpose: TOKEN_PURPOSE.PASSWORD_RESET,
          tokenHash: hashToken(token),
          expiresAt,
        },
        transaction,
      )

      await this.emailService.sendPasswordReset(
        { to: email, token },
        transaction,
      )
    })
  }
}
