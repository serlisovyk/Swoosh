import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { USER_COLUMNS, users } from './users.tables'
import type { NewUserRow, User } from './users.types'

@Injectable()
export class UsersRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(row: NewUserRow): Promise<User | undefined> {
    const [user] = await this.databaseService.db
      .insert(users)
      .values(row)
      .onConflictDoNothing()
      .returning(USER_COLUMNS)

    return user
  }
}
