import { Injectable } from '@nestjs/common'
import { hash, verify } from 'argon2'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { ValidationException } from '@/common/validation'
import { UsersRepository } from './users.repository'
import type { NewUserInput } from './users.input'
import { USER_ROLE } from './users.constants'
import type { User, UserRole } from './users.types'

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(
    { password, ...details }: NewUserInput,
    role: UserRole,
  ): Promise<User> {
    const passwordHash = await hash(password)

    const user = await this.usersRepository.insert({
      ...details,
      passwordHash,
      role,
    })

    if (!user) {
      throw new ValidationException({ email: FIELD_ERROR_CODE.TAKEN })
    }

    return user
  }

  findById(id: string): Promise<User | undefined> {
    return this.usersRepository.findById(id)
  }

  async findByPassword(
    email: string,
    password: string,
  ): Promise<User | undefined> {
    const found = await this.usersRepository.findByEmail(email)

    if (!found) {
      await hash(password)

      return
    }

    const { passwordHash, ...user } = found

    const isCorrect = await verify(passwordHash, password)

    if (!isCorrect) return

    return user
  }

  async createFirstAdmin(input: NewUserInput): Promise<User | undefined> {
    const hasAdmin = await this.usersRepository.hasAdmin()

    if (hasAdmin) return

    return this.create(input, USER_ROLE.ADMIN)
  }
}
