import type { ArticleInput } from '@/modules/blog'
import type { CategoryInput } from '@/modules/catalog/categories'
import type { Product, ProductInput } from '@/modules/catalog/products'
import type { CreateReviewInput } from '@/modules/catalog/reviews'
import type { User } from '@/modules/identity/users'
import type { PromoCodeInput } from '@/modules/sales/promo-codes'

interface ColorSeed {
  name: string
  hex: string
}

interface SizeStock {
  size: number
  stock: number
}

export interface ProductSeed extends Omit<
  ProductInput,
  'categoryId' | 'colors'
> {
  color: ColorSeed
  sizes: SizeStock[]
  photoAlt: string
}

export interface CategorySeed extends CategoryInput {
  products: ProductSeed[]
}

export interface ArticleSeed extends Pick<
  ArticleInput,
  'title' | 'slug' | 'topic' | 'summary' | 'text'
> {
  coverAlt: string
  publishedAt: string | null
}

export interface PersonSeed {
  email: string
  firstName: string
  lastName: string
  phone: string
}

export interface ReviewSeed extends Pick<CreateReviewInput, 'rating' | 'text'> {
  productSlug: string
}

export interface TestShop {
  categories: CategorySeed[]
  articles: ArticleSeed[]
  admin: PersonSeed
  managers: PersonSeed[]
  customer: PersonSeed
  reviewer: PersonSeed
  reviews: ReviewSeed[]
  promoCode: PromoCodeInput
}

export interface TestAccounts {
  admin: User
  reviewer: User
}

export interface OrderRequest {
  user: User
  person: PersonSeed
  products: Product[]
  author: User
}

export interface AddedJob {
  name: string
  data: object
}
