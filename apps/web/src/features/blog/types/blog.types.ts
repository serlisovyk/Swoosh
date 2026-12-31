import type { ShownPhoto } from '@/features/products'
import type { SCHEMA_CONTEXT } from '@/shared/constants'
import type {
  ArticleCardFragment,
  ArticleQuery,
  ArticlesQuery,
  ArticleTopic,
  ArticleTopicsQuery,
} from '@/shared/graphql/generated'
import type { RoutePageProps } from '@/shared/types'

export type ArticleHeadingLevel = 2 | 3

export type BlogSearchParams = Record<string, string | string[] | undefined>

export type ArticleTopicCounts = ArticleTopicsQuery['articleTopics']

export type ArticlesPage = Pick<ArticlesQuery['articles'], 'total' | 'items'>

export type Article = NonNullable<ArticleQuery['article']>

export type ArticlePhotos = Article['photos']

export interface BlogTopic {
  slug: string
  label: string
}

export interface BlogAddress {
  topic?: ArticleTopic
  page: number
}

export interface TopicLink {
  label: string
  href: string
  count: number
  isCurrent: boolean
}

export interface ArticlePhotoProps {
  photo: ShownPhoto | null | undefined
  sizes: string
  className: string | undefined
  isEager?: boolean
}

export interface ArticleImageProps {
  photo: ShownPhoto
  largestUrl: string
  sizes: string
  isEager?: boolean | undefined
}

export interface ArticleCardProps {
  article: ArticleCardFragment
  isPhotoEager?: boolean
  headingLevel?: ArticleHeadingLevel
  hasSummary?: boolean
}

export interface ArticleResultsProps {
  address: BlogAddress
  articles: ArticlesPage | undefined
}

export interface PastLastPageProps {
  address: BlogAddress
}

export interface TopicMenuProps {
  links: TopicLink[]
  className: string | undefined
}

export interface TopicListProps {
  links: TopicLink[]
}

export interface ArticleTextProps {
  text: string
  photos: ArticlePhotos
}

export interface ArticlePictureProps {
  photos: ArticlePhotos
  address: string | Blob | undefined
}

export interface MarkdownNode {
  type: string
  depth?: number
  children?: MarkdownNode[]
}

export interface ArticleScreenProps {
  params: RoutePageProps<'ARTICLE'>['params']
}

export interface BlogScreenProps {
  searchParams: Promise<BlogSearchParams>
}

export interface ArticleData {
  '@context': typeof SCHEMA_CONTEXT
  '@type': 'BlogPosting'
  headline: string
  description: string
  url: string
  image: string[]
  datePublished?: string
  author: AuthorData
}

export interface AuthorData {
  '@type': 'Organization'
  name: string
}
