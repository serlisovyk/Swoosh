import type { ArticleDetailsFragment } from '@/shared/graphql/generated'

export type ArticleDetails = ArticleDetailsFragment

export interface ArticleFormValues {
  title: string
  slug: string
  topic: string
  summary: string
  text: string
}

export interface TextFiles {
  knownFileIds: string[]
  coverFileId: string | undefined
}
