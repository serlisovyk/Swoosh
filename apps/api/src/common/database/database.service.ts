import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { getEnv, type AppEnv } from '../config/index.js'
import {
  DATABASE_CONNECTION_TIMEOUT_MS,
  DATABASE_QUERY_TIMEOUT_MS,
} from './database.constants.js'
import type { Database } from './database.types.js'

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  readonly db: Database

  private readonly logger = new Logger(DatabaseService.name)

  constructor(configService: ConfigService<AppEnv, true>) {
    const pool = new Pool({
      connectionString: getEnv(configService, 'database.url'),
      connectionTimeoutMillis: DATABASE_CONNECTION_TIMEOUT_MS,
      query_timeout: DATABASE_QUERY_TIMEOUT_MS,
    })

    pool.on('error', (error) => {
      this.logger.error(`Idle database connection failed: ${error.message}`)
    })

    this.db = drizzle({ client: pool })
  }

  async onApplicationShutdown(): Promise<void> {
    await this.db.$client.end()
  }
}
