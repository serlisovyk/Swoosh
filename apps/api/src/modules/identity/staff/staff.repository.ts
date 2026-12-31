import { Injectable } from '@nestjs/common'
import { and, desc, eq, gt } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { INVITATION_COLUMNS, staffInvitations } from './staff.tables'
import type { StaffInvitation } from './staff.models'
import type { InvitationLink, NewInvitationRow } from './staff.types'

@Injectable()
export class StaffRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(
    row: NewInvitationRow,
    transaction: Transaction,
  ): Promise<StaffInvitation | undefined> {
    const [invitation] = await transaction
      .insert(staffInvitations)
      .values(row)
      .onConflictDoNothing({ target: staffInvitations.email })
      .returning(INVITATION_COLUMNS)

    return invitation
  }

  async findByTokenHash(
    tokenHash: string,
    now: Date,
    transaction: Transaction,
  ): Promise<StaffInvitation | undefined> {
    const [invitation] = await transaction
      .select(INVITATION_COLUMNS)
      .from(staffInvitations)
      .where(
        and(
          eq(staffInvitations.tokenHash, tokenHash),
          gt(staffInvitations.expiresAt, now),
        ),
      )

    return invitation
  }

  async deleteByTokenHash(
    tokenHash: string,
    transaction: Transaction,
  ): Promise<boolean> {
    const taken = await transaction
      .delete(staffInvitations)
      .where(eq(staffInvitations.tokenHash, tokenHash))
      .returning({ id: staffInvitations.id })

    return taken.length > 0
  }

  async updateLink(
    id: string,
    link: InvitationLink,
    transaction: Transaction,
  ): Promise<StaffInvitation | undefined> {
    const [invitation] = await transaction
      .update(staffInvitations)
      .set(link)
      .where(eq(staffInvitations.id, id))
      .returning(INVITATION_COLUMNS)

    return invitation
  }

  async delete(
    id: string,
    transaction: Transaction,
  ): Promise<StaffInvitation | undefined> {
    const [invitation] = await transaction
      .delete(staffInvitations)
      .where(eq(staffInvitations.id, id))
      .returning(INVITATION_COLUMNS)

    return invitation
  }

  async findPage({
    limit,
    offset,
  }: PageWindow): Promise<Page<StaffInvitation>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select(INVITATION_COLUMNS)
        .from(staffInvitations)
        .orderBy(desc(staffInvitations.createdAt), desc(staffInvitations.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(staffInvitations),
    ])

    return { items, total }
  }
}
