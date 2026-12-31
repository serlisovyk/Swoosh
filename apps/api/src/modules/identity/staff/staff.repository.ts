import { Injectable } from '@nestjs/common'
import { desc, eq } from 'drizzle-orm'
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
