import { gte, sql, type SQL } from 'drizzle-orm'
import { products } from './products.tables'
import { SEARCH_SIMILARITY } from './products.constants'

export function toNameSimilarity(search: string): SQL {
  return sql`word_similarity(${search}, ${products.name})`
}

export function isNamedLike(search: string): SQL {
  return gte(toNameSimilarity(search), SEARCH_SIMILARITY)
}
