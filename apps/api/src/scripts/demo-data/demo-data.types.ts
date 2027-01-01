import type { ArticleInput } from '@/modules/blog'
import type { Product, ProductInput } from '@/modules/catalog/products'
import type { User } from '@/modules/identity/users'
import type { COLORS, VIEW_TEXTS } from './demo-data.constants'

export type ProductShape = 'low' | 'high' | 'runner'

export type PhotoView = keyof typeof VIEW_TEXTS

export type ColorKey = keyof typeof COLORS

export type ReadPicture = (picture: string) => Promise<Buffer<ArrayBuffer>>

export interface VariantSeed {
  color: ColorKey
  look: string
  views: PhotoView[]
  isSoldOut?: boolean
}

export interface ProductSeed {
  name: string
  shape: ProductShape
  gender: ProductInput['gender']
  price: number
  oldPrice?: number
  material?: string
  country?: string
  releaseYear?: number
  isNew?: boolean
  isHit?: boolean
  isSoldOut?: boolean
  isWithdrawn?: boolean
  description: string
  variants: VariantSeed[]
}

export interface CategorySeed {
  name: string
  slug: string
  products: ProductSeed[]
}

export interface PhotoSeed {
  picture: string
  alt: string
}

export interface ArticleSeed {
  title: string
  cover: string
  topic: ArticleInput['topic']
  publishedAt: string | null
  summary: string
  paragraphs: string[]
  pictures?: PhotoSeed[]
}

export interface PersonSeed {
  email: string
  firstName: string
  lastName: string
  phone: string
}

export interface ReviewSeed {
  rating: number
  text: string
  photoCount?: number
}

export interface ProductReviewsSeed {
  product: string
  reviews: ReviewSeed[]
}

export interface PendingReviewSeed extends ReviewSeed {
  product: string
  reviewer: number
}

export interface DemoData {
  categories: CategorySeed[]
  articles: ArticleSeed[]
  admin: PersonSeed
  customer: PersonSeed
  managers?: PersonSeed[]
  reviewers: PersonSeed[]
  reviews: ProductReviewsSeed[]
  pendingReviews: PendingReviewSeed[]
  customerCompletedProducts: string[]
  customerOpenProducts: string[]
  promoCode: PromoCodeSeed
  readPicture: ReadPicture
}

export interface PromoCodeSeed {
  code: string
  percent: number
  isActive: boolean
}

export interface DemoAccounts {
  admin: User
  customer: User
  reviewers: User[]
}

export interface AccountReview extends ReviewSeed {
  product: string
  isPublished: boolean
}

export interface MissingReview {
  seed: AccountReview
  product: Product
}

export interface OrderRequest {
  user: User
  person: PersonSeed
  products: Product[]
  author: User
  isCompleted: boolean
}

export interface AddedJob {
  name: string
  data: object
}
