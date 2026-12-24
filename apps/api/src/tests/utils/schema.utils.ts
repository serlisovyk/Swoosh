import { GraphQLSchemaHost } from '@nestjs/graphql'
import { jest } from '@jest/globals'
import { printSchema } from 'graphql'
import { JobsService } from '@/common/jobs'
import { createApp } from '../../app.factory'

export const SCHEMA_FILE = new URL('../../../schema.graphql', import.meta.url)

export async function printApiSchema(): Promise<string> {
  jest
    .spyOn(JobsService.prototype, 'onApplicationBootstrap')
    .mockResolvedValue()

  const app = await createApp({ logger: false })

  try {
    await app.init()

    return `${printSchema(app.get(GraphQLSchemaHost).schema)}\n`
  } finally {
    await app.close()

    jest.restoreAllMocks()
  }
}
