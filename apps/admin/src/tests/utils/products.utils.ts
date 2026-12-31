import { jest } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, ColorStocks, ProductOverrides } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { BOOTS, createCategoriesAnswer, RUNNING } from './categories.utils'

export const BOOTS_ID = '8f14e45f-ceea-467f-9e9b-2a1c1b6d0f11'

export function createColors(stocks: ColorStocks) {
  return Object.entries(stocks).map(([name, sizes]) => ({
    __typename: 'ProductColor' as const,
    id: `color-${name}`,
    name,
    sizes: Object.entries(sizes).map(([size, stock]) => ({
      __typename: 'ProductSize' as const,
      id: `size-${name}-${size}`,
      size: Number(size),
      stock,
    })),
  }))
}

export function createProduct(overrides: ProductOverrides = {}) {
  return {
    __typename: 'Product' as const,
    id: 'product-meadow',
    name: 'Meadow Runner',
    gender: 'UNISEX',
    price: 9000,
    oldPrice: null,
    isWithdrawn: false,
    publishedAt: '2026-12-01T10:00:00.000Z',
    category: RUNNING,
    photos: [createProductPhoto('meadow')],
    colors: createColors({ Black: { 41: 2, 42: 3 }, White: { 42: 0 } }),
    ...overrides,
  }
}

export function createProductPhoto(name: string, isReady = true) {
  const size = {
    __typename: 'PhotoSize' as const,
    url: `http://localhost:8334/${name}-360.webp`,
  }

  return {
    __typename: 'ProductPhoto' as const,
    fileId: `file-${name}`,
    sizes: isReady ? [size] : [],
  }
}

export function createProductsAnswer(
  items = [createProduct()],
  total = items.length,
) {
  const adminProducts = { __typename: 'ProductsPage', total, items }

  return { data: { adminProducts } }
}

export function stubProductsApi(role: UserRole | null = UserRole.ADMIN) {
  const api = stubApi()

  const products =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const change =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const stock = jest.fn<(variables: unknown) => ApiAnswer>()

  const csv = jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  products.mockReturnValue(createProductsAnswer())
  csv.mockReturnValue({ data: { adminProductsCsv: '\uFEFFName\r\n' } })
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') {
      if (!role) return createRefusal('UNAUTHORIZED')

      return createUserAnswer(role)
    }

    if (operationName === 'AdminProducts') return products(variables)
    if (operationName === 'Categories') {
      return createCategoriesAnswer([RUNNING, { ...BOOTS, id: BOOTS_ID }])
    }

    if (operationName === 'AdminProductsCsv') return csv(variables)
    if (operationName === 'ChangeStock') return change(variables)
    if (operationName === 'ProductStock') return stock(variables)

    return new Error(`The list sent ${operationName}`)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, products, csv, change, stock, getOperationNames }
}

export async function findProductRow(name: string) {
  const cell = await screen.findByText(name)
  const row = cell.closest('tr')

  if (!row) throw new Error(`No row of ${name}`)

  return within(row)
}
