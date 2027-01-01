import { Injectable } from '@nestjs/common'
import { and, desc, eq, gte, inArray, isNotNull } from 'drizzle-orm'
import type { LockStrength } from 'drizzle-orm/pg-core'
import {
  DatabaseService,
  requireInsertedRow,
  type Transaction,
} from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { ADDRESS_COLUMNS, addresses, USER_COLUMNS, users } from './users.tables'
import type { Address, User } from './users.models'
import { isFoundBy } from './users.utils'
import { USER_ROLE } from './users.enums'
import type {
  NewAddressRow,
  NewUserRow,
  UsersFilter,
  UserWithPasswordHash,
} from './users.types'

@Injectable()
export class UsersRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(
    row: NewUserRow,
    transaction?: Transaction,
  ): Promise<User | undefined> {
    const executor = transaction ?? this.databaseService.db

    const [user] = await executor
      .insert(users)
      .values(row)
      .onConflictDoNothing()
      .returning(USER_COLUMNS)

    return user
  }

  async update(
    id: string,
    changes: Partial<NewUserRow>,
    transaction?: Transaction,
  ): Promise<User | undefined> {
    const executor = transaction ?? this.databaseService.db

    const [user] = await executor
      .update(users)
      .set({ ...changes, id })
      .where(eq(users.id, id))
      .returning(USER_COLUMNS)

    return user
  }

  findByIds(ids: string[]): Promise<User[]> {
    return this.databaseService.db
      .select(USER_COLUMNS)
      .from(users)
      .where(inArray(users.id, ids))
  }

  async findPage(
    { search, roles }: UsersFilter,
    { limit, offset }: PageWindow,
  ): Promise<Page<User>> {
    const bySearch = search ? isFoundBy(search) : undefined
    const byRoles = roles?.length ? inArray(users.role, roles) : undefined

    const filter = and(bySearch, byRoles)

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select(USER_COLUMNS)
        .from(users)
        .where(filter)
        .orderBy(desc(users.createdAt), desc(users.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(users, filter),
    ])

    return { items, total }
  }

  countCreatedSince(since: Date): Promise<number> {
    return this.databaseService.db.$count(users, gte(users.createdAt, since))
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

  async lockPasswordHash(
    id: string,
    passwordHash: string,
    transaction: Transaction,
    strength: LockStrength = 'no key update',
  ): Promise<boolean> {
    const locked = await transaction
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, id), eq(users.passwordHash, passwordHash)))
      .for(strength)

    return locked.length > 0
  }

  async findIdByEmail(email: string): Promise<string | undefined> {
    const [user] = await this.databaseService.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))

    return user?.id
  }

  async findConfirmedIdByEmail(email: string): Promise<string | undefined> {
    const isConfirmed = and(
      eq(users.email, email),
      isNotNull(users.emailConfirmedAt),
    )

    const [user] = await this.databaseService.db
      .select({ id: users.id })
      .from(users)
      .where(isConfirmed)

    return user?.id
  }

  async lockIdByEmail(
    email: string,
    strength: LockStrength,
    transaction: Transaction,
  ): Promise<string | undefined> {
    const [user] = await transaction
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .for(strength)

    return user?.id
  }

  async lockByEmail(
    email: string,
    transaction: Transaction,
  ): Promise<User | undefined> {
    const [user] = await transaction
      .select(USER_COLUMNS)
      .from(users)
      .where(eq(users.email, email))
      .for('no key update')

    return user
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<User | undefined> {
    const [user] = await transaction
      .select(USER_COLUMNS)
      .from(users)
      .where(eq(users.id, id))
      .for('no key update')

    return user
  }

  async findAddress(userId: string): Promise<Address | undefined> {
    const [address] = await this.databaseService.db
      .select(ADDRESS_COLUMNS)
      .from(addresses)
      .where(eq(addresses.userId, userId))

    return address
  }

  async upsertAddress(
    userId: string,
    changes: Partial<NewAddressRow>,
    transaction?: Transaction,
  ): Promise<Address> {
    const executor = transaction ?? this.databaseService.db
    const row = { ...changes, userId }

    const rows = await executor
      .insert(addresses)
      .values(row)
      .onConflictDoUpdate({ target: addresses.userId, set: row })
      .returning(ADDRESS_COLUMNS)

    return requireInsertedRow(rows, 'address')
  }

  async lockAdminIds(transaction: Transaction): Promise<string[]> {
    const admins = await transaction
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, USER_ROLE.ADMIN))
      .orderBy(users.id)
      .for('update')

    return admins.map(({ id }) => id)
  }

  async delete(id: string, transaction: Transaction): Promise<void> {
    await transaction.delete(users).where(eq(users.id, id))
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
