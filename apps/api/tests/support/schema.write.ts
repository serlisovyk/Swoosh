import { writeFile } from 'node:fs/promises'
import { test } from '@jest/globals'
import { printApiSchema, SCHEMA_FILE } from './utils/schema.utils'

test('writes schema.graphql', async () => {
  await writeFile(SCHEMA_FILE, await printApiSchema())
})
