import { ConfigService } from '@nestjs/config'
import { describe, expect, test } from '@jest/globals'
import { JobsService } from '@/common/jobs/jobs.service'

const CLOSED_PORT_URL = 'postgresql://swoosh:swoosh@127.0.0.1:1/swoosh'

describe('JobsService', () => {
  test('starts and stops while the database is down', async () => {
    const jobsService = new JobsService(
      new ConfigService({ database: { url: CLOSED_PORT_URL } }),
    )

    await jobsService.onApplicationBootstrap()

    await expect(jobsService.add('send-letter', {})).rejects.toThrow(
      'ECONNREFUSED',
    )

    await expect(
      jobsService.beforeApplicationShutdown(),
    ).resolves.toBeUndefined()
  })
})
