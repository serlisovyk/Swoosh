import { GraphQLSchemaHost } from '@nestjs/graphql'
import { jest } from '@jest/globals'
import {
  getNamedType,
  isObjectType,
  printSchema,
  type GraphQLType,
} from 'graphql'
import { createApp } from '@/app.factory'
import { JobsService } from '@/common/jobs'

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

export function toSelection(type: GraphQLType | undefined): string {
  const named = getNamedType(type)

  if (!isObjectType(named)) return ''

  const fields = Object.values(named.getFields()).map(
    (field) => `${field.name}${toSelection(field.type)}`,
  )

  return ` { ${fields.join(' ')} }`
}
