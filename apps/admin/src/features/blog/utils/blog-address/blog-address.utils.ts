import type { ArticlesInput } from '@/shared/graphql/generated'
import { findOption, readChoice } from '@/shared/list'
import {
  ARTICLES_PAGE_SIZE,
  TOPIC_OPTIONS,
  TOPIC_PARAMETER,
} from '../../constants'

export function readTopic(searchParams: URLSearchParams): string {
  return readChoice(TOPIC_OPTIONS, searchParams.get(TOPIC_PARAMETER))
}

export function toArticlesInput(chosen: string, page: number): ArticlesInput {
  const topic = findOption(TOPIC_OPTIONS, chosen)?.topic

  return { page, pageSize: ARTICLES_PAGE_SIZE, ...(topic && { topic }) }
}
