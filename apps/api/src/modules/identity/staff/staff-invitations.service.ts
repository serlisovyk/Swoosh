import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { EmailService } from '@/common/email'
import { toPageWindow, type Page } from '@/common/pagination'
import { ValidationException } from '@/common/validation'
import { UsersService, type User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { createToken } from '@/shared/utils'
import { StaffRepository } from './staff.repository'
import type {
  InviteStaffMemberInput,
  StaffInvitationsInput,
} from './staff.input'
import type { StaffInvitation } from './staff.models'
import {
  toCancellationEntry,
  toInvitationEntry,
  toInvitationLink,
} from './staff.utils'
import { INVITATION_NOT_FOUND_MESSAGE } from './staff.constants'

@Injectable()
export class StaffInvitationsService {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly usersService: UsersService,
    private readonly journalService: JournalService,
    private readonly emailService: EmailService,
    private readonly databaseService: DatabaseService,
  ) {}

  findPage(input: StaffInvitationsInput): Promise<Page<StaffInvitation>> {
    return this.staffRepository.findPage(toPageWindow(input))
  }

  async invite(
    { name, email, role }: InviteStaffMemberInput,
    author: User,
  ): Promise<StaffInvitation> {
    const ownerId = await this.usersService.findIdByEmail(email)

    if (ownerId) {
      throw new ValidationException({ email: FIELD_ERROR_CODE.TAKEN })
    }

    const token = createToken()
    const link = toInvitationLink(token)

    return this.databaseService.db.transaction(async (transaction) => {
      const invitation = await this.staffRepository.insert(
        { name, email, role, ...link },
        transaction,
      )

      if (!invitation) {
        throw new ValidationException({ email: FIELD_ERROR_CODE.INVITED })
      }

      const entry = toInvitationEntry(invitation)

      await this.journalService.add(entry, author, transaction)

      await this.emailService.sendStaffInvitation(
        { to: email, role, token },
        transaction,
      )

      return invitation
    })
  }

  resend(id: string): Promise<StaffInvitation> {
    const token = createToken()
    const link = toInvitationLink(token)

    return this.databaseService.db.transaction(async (transaction) => {
      const invitation = await this.staffRepository.updateLink(
        id,
        link,
        transaction,
      )

      if (!invitation) {
        throw new NotFoundException(INVITATION_NOT_FOUND_MESSAGE)
      }

      const { email, role } = invitation

      await this.emailService.sendStaffInvitation(
        { to: email, role, token },
        transaction,
      )

      return invitation
    })
  }

  async cancel(id: string, author: User): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const invitation = await this.staffRepository.delete(id, transaction)

      if (!invitation) {
        throw new NotFoundException(INVITATION_NOT_FOUND_MESSAGE)
      }

      const entry = toCancellationEntry(invitation)

      await this.journalService.add(entry, author, transaction)
    })
  }
}
