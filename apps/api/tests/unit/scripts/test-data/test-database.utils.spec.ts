import { describe, expect, test } from '@jest/globals'
import { findTestDataRefusal } from '@/scripts/test-data/test-database.utils'

const TARGET = {
  nodeEnv: 'test',
  databaseUrl: 'postgresql://swoosh:swoosh@127.0.0.1:5434/swoosh_e2e',
  storageEndpoint: 'http://127.0.0.1:8334',
}

describe('findTestDataRefusal', () => {
  test('accepts the database of the browser tests on this computer', () => {
    const refusal = findTestDataRefusal(TARGET)

    expect(refusal).toBeUndefined()
  })

  test.each([
    'postgresql://swoosh:swoosh@127.0.0.1:5433/swoosh',
    'postgresql://swoosh:swoosh@127.0.0.1:5434/swoosh',
    'postgresql://swoosh:swoosh@127.0.0.1:5434',
  ])('refuses the other database of %s', (databaseUrl) => {
    const refusal = findTestDataRefusal({ ...TARGET, databaseUrl })

    expect(refusal).toBe('the database of DATABASE_URL must be swoosh_e2e')
  })

  test.each([
    { databaseUrl: 'postgresql://swoosh:swoosh@db.example.com/swoosh_e2e' },
    { storageEndpoint: 'https://storage.example.com' },
    { nodeEnv: 'production' },
  ])('refuses a target that is not local: %o', (change) => {
    const refusal = findTestDataRefusal({ ...TARGET, ...change })

    expect(refusal).toBeDefined()
  })
})
