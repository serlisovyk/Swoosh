import { SITEMAP_PAGE_SIZE } from '../constants'
import type { ListPage } from '../types'

export async function readEveryPage<Item>(
  readPage: (page: number) => Promise<ListPage<Item> | undefined>,
): Promise<Item[]> {
  const first = await readPage(1)

  if (!first) return []

  const pageCount = Math.ceil(first.total / SITEMAP_PAGE_SIZE)
  const restCount = Math.max(pageCount - 1, 0)

  const rest = await Promise.all(
    Array.from({ length: restCount }, (_, index) => readPage(index + 2)),
  )

  return [first, ...rest].flatMap((list) => list?.items ?? [])
}
