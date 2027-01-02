import { once } from 'node:events'
import { createServer, type Socket } from 'node:net'
import { Logger, ServiceUnavailableException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import {
  DATABASE_CHECK_TIMEOUT_MS,
  SystemRepository,
  SystemService,
} from '@/modules/platform/system'

const CLOSED_PORT = 1
const DELAY_ALLOWANCE_MS = 1000

function createService(port: number): SystemService {
  const url = `postgresql://swoosh:swoosh@127.0.0.1:${port}/swoosh`
  const database = new DatabaseService(new ConfigService({ database: { url } }))

  return new SystemService(new SystemRepository(database))
}

describe('SystemService', () => {
  afterEach(() => void jest.restoreAllMocks())

  test('reports a stopped database and warns without its address', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockReturnValue()

    expect(await createService(CLOSED_PORT).getSystemInfo()).toEqual({
      version: 'v1',
      isDatabaseAvailable: false,
    })
    expect(warn.mock.calls).toEqual([['The database does not answer']])
  })

  test('refuses the health check of a stopped database', async () => {
    jest.spyOn(Logger.prototype, 'warn').mockReturnValue()

    const check = createService(CLOSED_PORT).checkHealth()

    await expect(check).rejects.toThrow(ServiceUnavailableException)
  })

  test('does not wait for a database that never answers', async () => {
    const sockets: Socket[] = []
    const server = createServer((socket) => sockets.push(socket))

    server.listen(0, '127.0.0.1')

    await once(server, 'listening')

    const address = server.address()

    if (!address || typeof address === 'string') throw new Error('No port')

    const startedAt = performance.now()
    const { isDatabaseAvailable } = await createService(
      address.port,
    ).getSystemInfo()

    expect(isDatabaseAvailable).toBe(false)
    expect(sockets).toHaveLength(1)
    expect(performance.now() - startedAt).toBeLessThan(
      DATABASE_CHECK_TIMEOUT_MS + DELAY_ALLOWANCE_MS,
    )

    for (const socket of sockets) socket.destroy()

    server.close()
  })
})
