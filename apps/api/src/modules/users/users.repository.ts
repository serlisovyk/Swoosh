import { Injectable } from '@nestjs/common'
import { eq } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import { USER_COLUMNS, users } from './users.tables'
import { USER_ROLE } from './users.constants'
import type { NewUserRow, User, UserWithPasswordHash } from './users.types'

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

  async findById(id: string): Promise<User | undefined> {
    const [user] = await this.databaseService.db
      .select(USER_COLUMNS)
      .from(users)
      .where(eq(users.id, id))

    return user
  }

  async findByEmail(email: string): Promise<UserWithPasswordHash | undefined> {
    const [user] = await this.databaseService.db
      .select({ ...USER_COLUMNS, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))

    return user
  }

  async hasAdmin(): Promise<boolean> {
    const admins = await this.databaseService.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, USER_ROLE.ADMIN))
      .limit(1)

    return admins.length > 0
  }
}
