import type { INestApplicationContext } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { JobsService } from '@/common/jobs'
import { UsersService } from '@/modules/identity/users'
import { CreateAdminModule } from '@/scripts/create-admin.module'

describe('CreateAdminModule', () => {
  let context: INestApplicationContext

  beforeAll(async () => {
    context = await NestFactory.createApplicationContext(CreateAdminModule, {
      logger: false,
    })
  })

  afterAll(async () => {
    await context.close()
  })

  test('gives the users without the job queue', () => {
    expect(context.get(UsersService)).toBeInstanceOf(UsersService)
    expect(() => context.get(JobsService)).toThrow('JobsService')
  })
})
