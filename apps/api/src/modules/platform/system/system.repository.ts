import { Injectable } from '@nestjs/common'
import { sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'

@Injectable()
export class SystemRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async isDatabaseAvailable(): Promise<boolean> {
    try {
      await this.databaseService.db.execute(sql`select 1`)

      return true
    } catch {
      return false
    }
  }
}
