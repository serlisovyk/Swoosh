import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { sessions } from './auth.tables'
import type { NewSessionRow } from './auth.types'

@Injectable()
export class AuthRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertSession(row: NewSessionRow): Promise<void> {
    await this.databaseService.db.insert(sessions).values(row)
  }
}
