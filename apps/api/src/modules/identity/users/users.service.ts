import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { hash, verify } from 'argon2'
import type { LockStrength } from 'drizzle-orm/pg-core'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import type { Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors, ValidationException } from '@/common/validation'
import { UsersRepository } from './users.repository'
import type {
  AddressInput,
  NewUserInput,
  ProfileInput,
  UsersInput,
} from './users.input'
import type { Address, User } from './users.models'
import { isOnlyAdmin } from './users.utils'
import { USER_ROLE, type UserRole } from './users.enums'
import { USER_FIELDS_BY_CONSTRAINT } from './users.constants'
import type {
  NewAccount,
  NewStaffAccount,
  RoleChange,
  UserWithPasswordHash,
} from './users.types'

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(
    { password, ...details }: NewUserInput,
    role: UserRole,
    transaction?: Transaction,
  ): Promise<User> {
    const passwordHash = await this.hashPassword(password)

    const user = await this.usersRepository.insert(
      { ...details, passwordHash, role },
      transaction,
    )

    if (!user) {
      throw new ValidationException({ email: FIELD_ERROR_CODE.TAKEN })
    }

    return user
  }

  countCreatedSince(since: Date): Promise<number> {
    return this.usersRepository.countCreatedSince(since)
  }

  hashPassword(password: string): Promise<string> {
    return hash(password)
  }

  async createIfEmailFree(
    { address, ...account }: NewAccount,
    transaction: Transaction,
  ): Promise<User | undefined> {
    const user = await this.usersRepository.insert(
      { ...account, role: USER_ROLE.USER },
      transaction,
    )

    if (user && address) {
      await this.usersRepository.upsertAddress(user.id, address, transaction)
    }

    return user
  }

  async joinStaff(
    { email, name, role, password }: NewStaffAccount,
    transaction: Transaction,
  ): Promise<RoleChange> {
    const passwordHash = await this.hashPassword(password)
    const emailConfirmedAt = new Date()

    const created = await this.usersRepository.insert(
      { email, name, role, passwordHash, emailConfirmedAt },
      transaction,
    )

    if (created) return { user: created, previousRole: null }

    const owner = await this.usersRepository.lockByEmail(email, transaction)

    if (!owner) {
      throw new ConflictException('The account has just changed, try again')
    }

    const { id, role: previousRole } = owner

    const joinedRole = previousRole === USER_ROLE.USER ? role : previousRole

    const user = await this.usersRepository.update(
      id,
      { role: joinedRole, passwordHash, emailConfirmedAt },
      transaction,
    )

    if (!user) throw new NotFoundException()

    return { user, previousRole }
  }

  findById(id: string): Promise<User | undefined> {
    return this.usersRepository.findById(id)
  }

  findByIds(ids: string[]): Promise<User[]> {
    return this.usersRepository.findByIds(ids)
  }

  findIdByEmail(email: string): Promise<string | undefined> {
    return this.usersRepository.findIdByEmail(email)
  }

  findConfirmedIdByEmail(email: string): Promise<string | undefined> {
    return this.usersRepository.findConfirmedIdByEmail(email)
  }

  async setPassword(
    userId: string,
    password: string,
    transaction: Transaction,
  ): Promise<void> {
    const passwordHash = await hash(password)

    await this.usersRepository.update(userId, { passwordHash }, transaction)
  }

  async confirmEmail(userId: string, transaction: Transaction): Promise<void> {
    await this.usersRepository.update(
      userId,
      { emailConfirmedAt: new Date() },
      transaction,
    )
  }

  async changeEmail(
    userId: string,
    email: string,
    transaction: Transaction,
  ): Promise<void> {
    const changes = { email, emailConfirmedAt: new Date() }

    await this.usersRepository
      .update(userId, changes, transaction)
      .catch(rethrowAsFieldErrors(USER_FIELDS_BY_CONSTRAINT))
  }

  lockIdByEmail(
    email: string,
    strength: LockStrength,
    transaction: Transaction,
  ): Promise<string | undefined> {
    return this.usersRepository.lockIdByEmail(email, strength, transaction)
  }

  lockById(
    userId: string,
    transaction: Transaction,
  ): Promise<User | undefined> {
    return this.usersRepository.lockById(userId, transaction)
  }

  findPage({ search, roles, ...input }: UsersInput): Promise<Page<User>> {
    const filter = { search, roles }

    return this.usersRepository.findPage(filter, toPageWindow(input))
  }

  async updateProfile(userId: string, input: ProfileInput): Promise<User> {
    const user = await this.usersRepository.update(userId, input)

    if (!user) throw new NotFoundException()

    return user
  }

  async changeRole(
    userId: string,
    role: UserRole,
    transaction: Transaction,
  ): Promise<RoleChange> {
    const adminIds = await this.usersRepository.lockAdminIds(transaction)

    const before = await this.usersRepository.lockById(userId, transaction)

    if (!before) throw new NotFoundException()

    const { id, role: previousRole, emailConfirmedAt } = before

    const isLastAdminDemoted =
      isOnlyAdmin(adminIds, id) && role !== USER_ROLE.ADMIN

    if (isLastAdminDemoted) {
      throw new ConflictException('The last administrator keeps the role')
    }

    const isHired = previousRole === USER_ROLE.USER && role !== USER_ROLE.USER

    if (isHired && !emailConfirmedAt) {
      throw new ConflictException('The email of this account is not confirmed')
    }

    const user = await this.usersRepository.update(id, { role }, transaction)

    if (!user) throw new NotFoundException()

    return { user, previousRole }
  }

  findAddress(userId: string): Promise<Address | undefined> {
    return this.usersRepository.findAddress(userId)
  }

  updateAddress(
    userId: string,
    input: AddressInput,
  ): Promise<Address | undefined> {
    return this.usersRepository.upsertAddress(userId, input)
  }

  async findByPassword(
    email: string,
    password: string,
  ): Promise<UserWithPasswordHash | undefined> {
    const found = await this.usersRepository.findByEmail(email)

    if (!found) {
      await hash(password)

      return
    }

    const isCorrect = await verify(found.passwordHash, password)

    if (!isCorrect) return

    return found
  }

  lockPasswordHash(
    userId: string,
    passwordHash: string,
    transaction: Transaction,
  ): Promise<boolean> {
    return this.usersRepository.lockPasswordHash(
      userId,
      passwordHash,
      transaction,
    )
  }

  async lockForRemoval(
    { id, passwordHash }: UserWithPasswordHash,
    transaction: Transaction,
  ): Promise<boolean> {
    const adminIds = await this.usersRepository.lockAdminIds(transaction)

    if (isOnlyAdmin(adminIds, id)) {
      throw new ConflictException('The last administrator keeps the account')
    }

    return this.usersRepository.lockPasswordHash(
      id,
      passwordHash,
      transaction,
      'update',
    )
  }

  remove(userId: string, transaction: Transaction): Promise<void> {
    return this.usersRepository.delete(userId, transaction)
  }

  async createFirstAdmin(input: NewUserInput): Promise<User | undefined> {
    const hasAdmin = await this.usersRepository.hasAdmin()

    if (hasAdmin) return

    return this.create(input, USER_ROLE.ADMIN)
  }
}
