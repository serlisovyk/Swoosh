import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { AppLogger } from '@/common/logger/logger.service'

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

  afterEach(() => {
    jest.restoreAllMocks()
  })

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
