import { useState } from 'react'
import { readRecordFailure } from '@/shared/record'
import { useAdminArticleQuery } from '../queries'
import type { ArticleDetails } from '../types'

export function useArticle(id: string) {
  const { article: read, error, retry } = useAdminArticleQuery(id)

  const [base, setBase] = useState<ArticleDetails>()

  if (!base && read) setBase(read)

  const failure = readRecordFailure(error)

  return { base, article: read ?? base, setBase, retry, ...failure }
}
