import { RESULTS_ID } from '../../constants'
import type { ArticleRow } from '../../types'

export function toPublicationButtonId(id: string) {
  return `article-${id}-publication`
}

export function toDeleteButtonId(id: string) {
  return `article-${id}-delete`
}

export function focusPublicationButton(id: string) {
  document.getElementById(toPublicationButtonId(id))?.focus()
}

export function focusNeighbour(articles: ArticleRow[], removedId: string) {
  const index = articles.findIndex((article) => article.id === removedId)
  const neighbour = articles[index + 1] ?? articles[index - 1]

  const targetId = neighbour ? toDeleteButtonId(neighbour.id) : RESULTS_ID

  document.getElementById(targetId)?.focus()
}
