import { Injectable } from '@nestjs/common'
import { and, eq, gt, lte } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import { sessions } from './auth.tables'
import type { NewSessionRow } from './auth.types'

@Injectable()
export class AuthRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertSession(row: NewSessionRow): Promise<void> {
    await this.databaseService.db.insert(sessions).values(row)
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.databaseService.db
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash))
  }

  async deleteExpiredSessions(now: Date): Promise<void> {
    await this.databaseService.db
      .delete(sessions)
      .where(lte(sessions.expiresAt, now))
  }

  async findSessionUserId(
    tokenHash: string,
    now: Date,
  ): Promise<string | undefined> {
    const [session] = await this.databaseService.db
      .select({ userId: sessions.userId })
      .from(sessions)
      .where(
        and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)),
      )

    return session?.userId
  }
}
