import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { toArticleState } from './article-state.utils'

const NOW = '2026-12-31T12:00:00.000Z'

describe('toArticleState', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(NOW) })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  test.each([
    [null, 'DRAFT'],
    ['2026-12-30T12:00:00.000Z', 'PUBLISHED'],
    [NOW, 'PUBLISHED'],
    ['2026-12-31T12:00:00.001Z', 'SCHEDULED'],
  ])('reads the date %s as %s', (publishedAt, state) => {
    expect(toArticleState(publishedAt)).toBe(state)
  })
})
