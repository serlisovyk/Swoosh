import { randomUUID } from 'node:crypto'
import { describe, expect, test } from '@jest/globals'
import { toSlug } from '@swoosh/shared'
import { createValidationPipe } from '@/common/validation'
import { ArticleInput } from '@/modules/blog'
import { CategoryInput } from '@/modules/catalog/categories'
import { ProductInput } from '@/modules/catalog/products'
import { CreateReviewInput } from '@/modules/catalog/reviews'
import { NewUserInput } from '@/modules/identity/users'
import { PromoCodeInput } from '@/modules/sales/promo-codes'
import {
  ADMIN,
  ARTICLES,
  CATEGORIES,
  CUSTOMER,
  CUSTOMER_COMPLETED_PRODUCTS,
  CUSTOMER_OPEN_PRODUCTS,
  PENDING_REVIEWS,
  PRODUCT_PHOTOS,
  PROMO_CODE,
  REVIEWERS,
  REVIEWS,
} from '@/scripts/demo-data/data'
import {
  toArticleText,
  toPhotos,
  toProductFields,
} from '@/scripts/demo-data/demo-data.utils'
import { toPhotoPath } from '@/scripts/demo-data/download-photos.utils'

const products = CATEGORIES.flatMap((category) => category.products)

const reviews = [
  ...REVIEWS.flatMap((group) => group.reviews),
  ...PENDING_REVIEWS,
]

function validate(metatype: new () => object, value: object): Promise<unknown> {
  return createValidationPipe().transform(value, { type: 'body', metatype })
}

describe('the demo data', () => {
  test('passes the rules of categories and products', async () => {
    const categories = CATEGORIES.map(({ name, slug, position }) =>
      validate(CategoryInput, { name, slug, position }),
    )
    const fields = products.map((product) =>
      validate(ProductInput, toProductFields(product, randomUUID())),
    )

    await expect(Promise.all([...categories, ...fields])).resolves.toBeDefined()
  })

  test('passes the rules of articles', async () => {
    const inputs = ARTICLES.map((article) =>
      validate(ArticleInput, {
        title: article.title,
        slug: toSlug(article.title),
        summary: article.summary,
        topic: article.topic,
        text: toArticleText(article.paragraphs, [randomUUID(), randomUUID()]),
      }),
    )

    await expect(Promise.all(inputs)).resolves.toBeDefined()
  })

  test('passes the rules of accounts and reviews', async () => {
    const people = [ADMIN, CUSTOMER, ...REVIEWERS].map((person) =>
      validate(NewUserInput, {
        email: person.email,
        password: 'long-enough',
        name: `${person.firstName} ${person.lastName}`,
        phone: person.phone,
      }),
    )
    const texts = reviews.map(({ rating, text }) =>
      validate(CreateReviewInput, { productId: randomUUID(), rating, text }),
    )

    await expect(Promise.all([...people, ...texts])).resolves.toBeDefined()
  })

  test('passes the rules of the promo code', async () => {
    await expect(validate(PromoCodeInput, PROMO_CODE)).resolves.toBeDefined()
  })

  test('has four published articles in every topic', () => {
    const now = new Date().toISOString()

    const topics = ARTICLES.filter(
      ({ publishedAt }) => publishedAt !== null && publishedAt < now,
    ).map(({ topic }) => topic)

    const counts = Object.values(Object.groupBy(topics, (topic) => topic)).map(
      (group) => group.length,
    )

    expect(ARTICLES).toHaveLength(18)
    expect(counts).toEqual([4, 4, 4, 4])
  })

  test('has no unique key and no text twice', () => {
    const groups = [
      CATEGORIES.map(({ slug }) => slug),
      products.map(({ name }) => toSlug(name)),
      products.map(({ description }) => description),
      ARTICLES.map(({ title }) => toSlug(title)),
      ARTICLES.map(({ summary }) => summary),
      [ADMIN, CUSTOMER, ...REVIEWERS].map(({ email }) => email),
      reviews.map(({ text }) => text),
    ]

    expect(groups.map((group) => group.length - new Set(group).size)).toEqual(
      groups.map(() => 0),
    )
  })

  test('has a photo in the list for every picture', () => {
    const pictures = [
      ...products.flatMap((product) => toPhotos(product)),
      ...ARTICLES.flatMap((article) => article.pictures ?? []),
      ...ARTICLES.map(({ cover }) => ({ picture: cover })),
    ].map(({ picture }) => picture)
    const paths = products.flatMap((product) =>
      toPhotos(product).map(({ picture }) => toPhotoPath(picture)),
    )

    expect(pictures.filter((picture) => !toPhotoPath(picture))).toEqual([])
    expect(paths).toHaveLength(Object.values(PRODUCT_PHOTOS).flat().length)
    expect(new Set(paths).size).toBe(paths.length)
  })

  test('reviews only products that can be ordered', () => {
    const orderable = new Set(
      products
        .filter(({ isSoldOut, isWithdrawn }) => !isSoldOut && !isWithdrawn)
        .map(({ name }) => name),
    )
    const named = [
      ...REVIEWS.map(({ product }) => product),
      ...PENDING_REVIEWS.map(({ product }) => product),
      ...CUSTOMER_COMPLETED_PRODUCTS,
      ...CUSTOMER_OPEN_PRODUCTS,
    ]

    expect(named.filter((name) => !orderable.has(name))).toEqual([])
  })

  test('has a reviewer for every review of a product', () => {
    const counts = REVIEWS.map((group) => group.reviews.length)

    expect(Math.max(...counts)).toBeLessThanOrEqual(REVIEWERS.length)
    expect(PENDING_REVIEWS.every((item) => item.reviewer < 7)).toBe(true)
    expect(PROMO_CODE.code).toBe('DEMO10')
  })
})
