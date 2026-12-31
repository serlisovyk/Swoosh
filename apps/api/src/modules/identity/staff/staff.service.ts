import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { UsersService, type User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import type { ChangeUserRoleInput } from './staff.input'
import { toRoleChangeEntry } from './staff.utils'

@Injectable()
export class StaffService {
  constructor(
    private readonly usersService: UsersService,
    private readonly journalService: JournalService,
    private readonly databaseService: DatabaseService,
  ) {}

  changeRole(
    { userId, role }: ChangeUserRoleInput,
    author: User,
  ): Promise<User> {
    return this.databaseService.db.transaction(async (transaction) => {
      const change = await this.usersService.changeRole(
        userId,
        role,
        transaction,
      )

      const { user, previousRole } = change

      if (user.role !== previousRole) {
        const entry = toRoleChangeEntry(change)

        await this.journalService.add(entry, author, transaction)
      }

      return user
    })
  }
}
