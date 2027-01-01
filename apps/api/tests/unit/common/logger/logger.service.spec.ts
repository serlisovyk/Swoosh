import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DrizzleQueryError } from 'drizzle-orm'
import { AppLogger } from '@/common/logger'

describe('AppLogger', () => {
  let output: string
  let errorOutput: string

  beforeEach(() => {
    output = ''
    errorOutput = ''

    jest.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
      errorOutput += String(chunk)

      return true
    })

    jest.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      output += String(chunk)

      return true
    })
  })

  afterEach(() => void jest.restoreAllMocks())

  test('writes colored text for a person in development', () => {
    const logger = new AppLogger({ level: 'log', isDevelopment: true })

    logger.log('ready')

    expect(output).toContain('[Nest]')
    expect(output).toContain('ready')
  })

  test('keeps a value with a line break on its line', () => {
    const logger = new AppLogger({ level: 'log', isDevelopment: true })

    logger.log('request completed', { path: '/a\n[Nest] forged' })

    expect(output.trim().split('\n')).toHaveLength(1)
  })

  test('survives an error that causes itself', () => {
    const logger = new AppLogger({ level: 'log', isDevelopment: false })
    const error = new Error('loop')

    error.cause = error

    logger.error(error)

    expect(output + errorOutput).toContain('[Circular]')
  })

  test.each([true, false])(
    'writes a failed query and why, not what was sent with it, development: %s',
    (isDevelopment) => {
      const logger = new AppLogger({ level: 'log', isDevelopment })

      const failed = new DrizzleQueryError(
        'insert into "users" ("email") values ($1)',
        ['SECRET'],
        Object.assign(new Error('duplicate key'), { detail: 'SECRET' }),
      )

      logger.error('The letter was not queued', failed)
      logger.warn('Not checked', { orderId: 7 }, failed)
      logger.error(new Error('The job failed', { cause: failed }))

      const written = output + errorOutput

      expect(written).toContain('Failed query: insert into')
      expect(written).toContain('values ($1)')
      expect(written).toContain('duplicate key')
      expect(written).not.toContain('SECRET')
    },
  )

  test('writes nothing below its level', () => {
    const logger = new AppLogger({ level: 'warn', isDevelopment: false })

    logger.log('skipped')
    logger.warn('written')

    expect(output).not.toContain('skipped')
    expect(output).toContain('written')
  })

  test('writes nothing when silent', () => {
    const logger = new AppLogger({ level: 'silent', isDevelopment: false })

    logger.warn('skipped')

    expect(output).toBe('')
  })
})
