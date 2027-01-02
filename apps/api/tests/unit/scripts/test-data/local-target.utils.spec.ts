import { afterEach, describe, expect, test } from '@jest/globals'
import { findRefusal } from '@/scripts/test-data/local-target.utils'

const local = {
  nodeEnv: 'development',
  databaseUrl: 'postgresql://swoosh:swoosh@127.0.0.1:5433/swoosh',
  storageEndpoint: 'http://127.0.0.1:8334',
}

const remoteUrl = 'postgresql://swoosh:swoosh@db.example.com:5432/swoosh'

describe('findRefusal', () => {
  const savedHost = process.env.PGHOST

  afterEach(() => {
    process.env.PGHOST = savedHost

    if (savedHost === undefined) delete process.env.PGHOST
  })

  test.each(['localhost', '127.0.0.1', '[::1]'])(
    'allows a database and a storage on %s',
    (host) => {
      const target = {
        nodeEnv: 'test',
        databaseUrl: `postgresql://swoosh:swoosh@${host}:5433/swoosh`,
        storageEndpoint: `http://${host}:8334`,
      }

      expect(findRefusal(target)).toBeUndefined()
    },
  )

  test.each(['production', 'staging', '', undefined])(
    'refuses the environment %s',
    (nodeEnv) => {
      expect(findRefusal({ ...local, nodeEnv })).toMatch(/NODE_ENV/)
    },
  )

  test('refuses a remote database', () => {
    const target = { ...local, databaseUrl: remoteUrl }

    expect(findRefusal(target)).toMatch(/database/)
  })

  test('sees a host named in the query of the address', () => {
    const databaseUrl = `${local.databaseUrl}?host=db.example.com`

    expect(findRefusal({ ...local, databaseUrl })).toMatch(/database/)
  })

  test('sees the host of PGHOST when the address has none', () => {
    process.env.PGHOST = 'db.example.com'

    const databaseUrl = 'postgresql:///swoosh'

    expect(findRefusal({ ...local, databaseUrl })).toMatch(/database/)
  })

  test('refuses without the address of the database', () => {
    const target = { ...local, databaseUrl: undefined }

    expect(findRefusal(target)).toMatch(/database/)
  })

  test.each([
    undefined,
    'https://s3.example.com',
    'http://127.0.0.1.example.com',
  ])('refuses the storage %s', (storageEndpoint) => {
    expect(findRefusal({ ...local, storageEndpoint })).toMatch(/S3_ENDPOINT/)
  })
})
