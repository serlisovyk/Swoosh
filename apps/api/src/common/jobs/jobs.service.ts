import {
  Injectable,
  Logger,
  type BeforeApplicationShutdown,
  type OnApplicationBootstrap,
  type PipeTransform,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { sql } from 'drizzle-orm'
import { fromDrizzle, PgBoss, type Job } from 'pg-boss'
import { getEnv, type AppEnv } from '@/common/config'
import {
  DATABASE_CONNECTION_TIMEOUT_MS,
  type Transaction,
} from '@/common/database'
import { createValidationPipe, ValidationException } from '@/common/validation'
import { JOB_QUEUE_OPTIONS, START_ATTEMPTS } from './jobs.constants'
import type { JobDefinition } from './jobs.types'

@Injectable()
export class JobsService
  implements OnApplicationBootstrap, BeforeApplicationShutdown
{
  private readonly logger = new Logger(JobsService.name)

  private readonly validationPipe: PipeTransform<unknown, Promise<object>> =
    createValidationPipe()

  private readonly definitions: JobDefinition[] = []

  private readonly boss: PgBoss

  constructor(configService: ConfigService<AppEnv, true>) {
    this.boss = new PgBoss({
      connectionString: getEnv(configService, 'database.url'),
      connectionTimeoutMillis: DATABASE_CONNECTION_TIMEOUT_MS,
    })

    this.boss.on('error', ({ stack }) => {
      this.logger.error('The job queue failed', stack)
    })

    this.boss.on('warning', ({ message }) => {
      this.logger.warn(message)
    })
  }

  register<T extends object>(definition: JobDefinition<T>): void {
    this.definitions.push(definition)
  }

  async add(
    name: string,
    data: object,
    transaction?: Transaction,
  ): Promise<void> {
    const options = transaction && { db: fromDrizzle(transaction, sql) }

    await this.boss.send(name, data, options)
  }

  async addMany(
    name: string,
    items: object[],
    transaction: Transaction,
  ): Promise<void> {
    if (items.length === 0) return

    const jobs = items.map((data) => ({ data }))

    await this.boss.insert(name, jobs, { db: fromDrizzle(transaction, sql) })
  }

  async onApplicationBootstrap(): Promise<void> {
    try {
      await this.boss.start()
    } catch {
      void this.startLater()

      return
    }

    await this.startJobs()
  }

  async beforeApplicationShutdown(): Promise<void> {
    await this.boss.stop()
  }

  private async startLater(): Promise<void> {
    try {
      await this.boss.start({ attempts: START_ATTEMPTS })

      await this.startJobs()
    } catch (error) {
      this.logger.warn('The job queue did not start', error)
    }
  }

  private async startJobs(): Promise<void> {
    for (const definition of this.definitions) {
      const options = { ...JOB_QUEUE_OPTIONS, ...definition.retry }

      await this.boss.createQueue(definition.name, options)

      await this.boss.updateQueue(definition.name, {
        retryDelayMax: null,
        ...options,
      })

      await this.boss.work(definition.name, async (jobs) => {
        for (const job of jobs) await this.run(definition, job)
      })
    }

    await this.updateSchedules()
  }

  private async updateSchedules(): Promise<void> {
    for (const { name, cron } of this.definitions) {
      if (cron) await this.boss.schedule(name, cron)
    }

    const schedules = await this.boss.getSchedules()

    for (const { name } of schedules) {
      const isScheduled = this.definitions.some(
        (definition) => definition.name === name && definition.cron,
      )

      if (!isScheduled) await this.boss.unschedule(name)
    }
  }

  private async run(
    definition: JobDefinition,
    job: Job<unknown>,
  ): Promise<void> {
    try {
      const data = await this.validationPipe.transform(job.data, {
        type: 'body',
        metatype: definition.data,
      })

      await definition.handle(data, job.id)
    } catch (error) {
      const attempt = job.retryCount + 1

      const reason = error instanceof ValidationException ? error.fields : error

      this.logger.error(
        `Job ${definition.name} (${job.id}) failed on attempt ${attempt}`,
        reason,
      )

      throw error
    }
  }
}
