import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { describe, expect, jest, test } from '@jest/globals'
import { PgBoss } from 'pg-boss'
import { JobsService } from '@/common/jobs'

const CLOSED_PORT_URL = 'postgresql://swoosh:swoosh@127.0.0.1:1/swoosh'

function createJobsService(): JobsService {
  return new JobsService(
    new ConfigService({ database: { url: CLOSED_PORT_URL } }),
  )
}

describe('JobsService', () => {
  test('starts and stops while the database is down', async () => {
    const jobsService = createJobsService()

    await jobsService.onApplicationBootstrap()

    await expect(jobsService.add('send-letter', {})).rejects.toThrow(
      'ECONNREFUSED',
    )

    await expect(
      jobsService.beforeApplicationShutdown(),
    ).resolves.toBeUndefined()
  })

  test('logs why the queue failed, not the row that PostgreSQL names', () => {
    const logError = jest.spyOn(Logger.prototype, 'error').mockReturnValue()
    const listen = jest.spyOn(PgBoss.prototype, 'on')

    createJobsService()

    const [boss] = listen.mock.contexts

    if (!(boss instanceof PgBoss)) throw new Error('No queue')

    const { name, message, stack } = new Error('a row was refused')

    const failure = {
      name,
      message,
      stack,
      detail: 'Failing row contains (SECRET)',
    }

    boss.emit('error', failure)

    const logged = JSON.stringify(logError.mock.calls)

    expect(logged).toContain('a row was refused')
    expect(logged).not.toContain('SECRET')

    jest.restoreAllMocks()
  })
})
