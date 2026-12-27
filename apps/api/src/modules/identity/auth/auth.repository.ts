import { Injectable } from '@nestjs/common'
import { and, eq, gt, lte, ne } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { oneTimeTokens, sessions } from './auth.tables'
import type {
  NewOneTimeTokenRow,
  NewSessionRow,
  TakenOneTimeToken,
  TokenPurpose,
} from './auth.types'

@Injectable()
export class AuthRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertSession(
    row: NewSessionRow,
    transaction?: Transaction,
  ): Promise<void> {
    const executor = transaction ?? this.databaseService.db

    await executor.insert(sessions).values(row)
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.databaseService.db
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash))
  }

  async deleteUserSessions(
    userId: string,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.delete(sessions).where(eq(sessions.userId, userId))
  }

  async deleteOtherSessions(
    userId: string,
    keptTokenHash: string,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .delete(sessions)
      .where(
        and(eq(sessions.userId, userId), ne(sessions.tokenHash, keptTokenHash)),
      )
  }

  async saveOneTimeToken(
    row: NewOneTimeTokenRow,
    transaction: Transaction,
  ): Promise<void> {
    const { tokenHash, expiresAt, newEmail } = row

    await transaction
      .insert(oneTimeTokens)
      .values(row)
      .onConflictDoUpdate({
        target: [oneTimeTokens.userId, oneTimeTokens.purpose],
        set: { tokenHash, expiresAt, newEmail },
      })
  }

  async findOneTimeTokenUserId(
    tokenHash: string,
    transaction: Transaction,
  ): Promise<string | undefined> {
    const [token] = await transaction
      .select({ userId: oneTimeTokens.userId })
      .from(oneTimeTokens)
      .where(eq(oneTimeTokens.tokenHash, tokenHash))

    return token?.userId
  }

  async takeOneTimeToken(
    tokenHash: string,
    purpose: TokenPurpose,
    now: Date,
    transaction: Transaction,
  ): Promise<TakenOneTimeToken | undefined> {
    const [token] = await transaction
      .delete(oneTimeTokens)
      .where(
        and(
          eq(oneTimeTokens.tokenHash, tokenHash),
          eq(oneTimeTokens.purpose, purpose),
          gt(oneTimeTokens.expiresAt, now),
        ),
      )
      .returning({
        userId: oneTimeTokens.userId,
        newEmail: oneTimeTokens.newEmail,
      })

    return token
  }

  async deleteUserOneTimeTokens(
    userId: string,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .delete(oneTimeTokens)
      .where(eq(oneTimeTokens.userId, userId))
  }

  async deleteExpiredSessions(now: Date): Promise<void> {
    await this.databaseService.db
      .delete(sessions)
      .where(lte(sessions.expiresAt, now))
  }

  async deleteExpiredOneTimeTokens(now: Date): Promise<void> {
    await this.databaseService.db
      .delete(oneTimeTokens)
      .where(lte(oneTimeTokens.expiresAt, now))
  }

  async findSessionUserId(
    tokenHash: string,
    now: Date,
    transaction?: Transaction,
  ): Promise<string | undefined> {
    const [session] = await (transaction ?? this.databaseService.db)
      .select({ userId: sessions.userId })
      .from(sessions)
      .where(
        and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)),
      )

    return session?.userId
  }
}
