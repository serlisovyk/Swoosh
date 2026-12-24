import { describe, expect, test } from '@jest/globals'
import { findStatusSources } from '../orders.utils'

describe('findStatusSources', () => {
  test.each([
    ['COMPLETED' as const, ['PROCESSING']],
    ['CANCELLED' as const, ['PROCESSING']],
    ['PROCESSING' as const, []],
  ])('lets an order reach %s from %j only', (status, sources) => {
    expect(findStatusSources(status)).toEqual(sources)
  })
})
