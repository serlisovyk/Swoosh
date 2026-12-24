import { describe, expect, test } from '@jest/globals'
import { PaginationInput } from '@/common/pagination/pagination.input'
import { toPageWindow } from '@/common/pagination/pagination.utils'
import { createValidationPipe } from '@/common/validation'

function transform(input: object): Promise<unknown> {
  return createValidationPipe().transform(input, {
    type: 'body',
    metatype: PaginationInput,
  })
}

describe('PaginationInput', () => {
  test.each([
    { page: 1, pageSize: 1 },
    { page: 10_000, pageSize: 100 },
  ])('takes %j', async (input) => {
    expect(await transform(input)).toEqual(input)
  })

  test.each([
    ['page', 0],
    ['page', 10_001],
    ['pageSize', 0],
    ['pageSize', 101],
  ])('refuses the %s %d', async (field, value) => {
    const input = { page: 1, pageSize: 20, [field]: value }

    await expect(transform(input)).rejects.toMatchObject({
      fields: { [field]: 'INVALID' },
    })
  })
})

describe('toPageWindow', () => {
  test.each([
    [
      { page: 1, pageSize: 20 },
      { limit: 20, offset: 0 },
    ],
    [
      { page: 3, pageSize: 7 },
      { limit: 7, offset: 14 },
    ],
  ])('turns %j into %j', (input, window) => {
    expect(toPageWindow(input)).toEqual(window)
  })
})
