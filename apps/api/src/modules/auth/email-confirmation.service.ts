import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { ValidationException } from '@/common/validation'
import { UsersService } from '@/modules/users'
import { AuthRepository } from './auth.repository'
import type { ConfirmEmailInput } from './auth.input'
import { hashToken } from './auth.utils'
import { TOKEN_PURPOSE } from './auth.constants'

@Injectable()
export class EmailConfirmationService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly databaseService: DatabaseService,
  ) {}

  async confirmEmail({ token }: ConfirmEmailInput): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const userId = await this.authRepository.takeOneTimeToken(
        hashToken(token),
        TOKEN_PURPOSE.EMAIL_CONFIRMATION,
        new Date(),
        transaction,
      )

      if (!userId) {
        throw new ValidationException({ token: FIELD_ERROR_CODE.INVALID })
      }

      await this.usersService.confirmEmail(userId, transaction)
    })
  }
}
