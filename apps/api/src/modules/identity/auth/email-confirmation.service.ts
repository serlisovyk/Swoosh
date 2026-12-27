import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { EmailService } from '@/common/email'
import { JobsService } from '@/common/jobs'
import { ValidationException } from '@/common/validation'
import { UsersService } from '@/modules/identity/users'
import { createToken, hashToken, seconds } from '@/shared/utils'
import { AuthRepository } from './auth.repository'
import { EmailConfirmationJobData, type ConfirmEmailInput } from './auth.input'
import {
  EMAIL_CONFIRMATION_JOB,
  EMAIL_CONFIRMATION_LIFETIME_SECONDS,
  TOKEN_PURPOSE,
} from './auth.constants'

@Injectable()
export class EmailConfirmationService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly emailService: EmailService,
    private readonly databaseService: DatabaseService,
    private readonly jobsService: JobsService,
  ) {
    jobsService.register({
      name: EMAIL_CONFIRMATION_JOB,
      data: EmailConfirmationJobData,
      handle: ({ userId }) => this.sendLink(userId),
    })
  }

  async requestLink(userId: string, transaction?: Transaction): Promise<void> {
    await this.jobsService.add(EMAIL_CONFIRMATION_JOB, { userId }, transaction)
  }

  async confirmEmail(
    userId: string,
    { token }: ConfirmEmailInput,
  ): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      await this.usersService.lockById(userId, transaction)

      const taken = await this.authRepository.takeOneTimeToken(
        hashToken(token),
        TOKEN_PURPOSE.EMAIL_CONFIRMATION,
        new Date(),
        transaction,
      )

      if (taken?.userId !== userId) {
        throw new ValidationException({ token: FIELD_ERROR_CODE.INVALID })
      }

      await this.usersService.confirmEmail(userId, transaction)
    })
  }

  private async sendLink(userId: string): Promise<void> {
    const user = await this.usersService.findById(userId)

    if (!user || user.emailConfirmedAt) return

    const { email, name } = user

    const token = createToken()
    const expiresAt = new Date(
      Date.now() + seconds(EMAIL_CONFIRMATION_LIFETIME_SECONDS),
    )

    await this.databaseService.db.transaction(async (transaction) => {
      const lockedId = await this.usersService.lockIdByEmail(
        email,
        'key share',
        transaction,
      )

      if (lockedId !== userId) return

      await this.authRepository.saveOneTimeToken(
        {
          userId,
          purpose: TOKEN_PURPOSE.EMAIL_CONFIRMATION,
          tokenHash: hashToken(token),
          expiresAt,
        },
        transaction,
      )

      await this.emailService.sendWelcome(
        { to: email, name, token },
        transaction,
      )
    })
  }
}
