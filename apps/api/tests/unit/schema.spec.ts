import { readFile } from 'node:fs/promises'
import { describe, expect, test } from '@jest/globals'
import { printApiSchema, SCHEMA_FILE } from '@tests/support/utils/schema.utils'

describe('schema.graphql', () => {
  test('is the schema of the API, written by pnpm schema:write', async () => {
    const file = await readFile(SCHEMA_FILE, 'utf8')

    expect(file.replaceAll('\r\n', '\n')).toBe(await printApiSchema())
  })
})
