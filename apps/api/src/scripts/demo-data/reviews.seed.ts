import { NotFoundException, type INestApplicationContext } from '@nestjs/common'
import { IMAGE_TYPE, toSlug } from '@swoosh/shared'
import { MAX_PAGE_SIZE } from '@/common/pagination'
import { ProductsService, type Product } from '@/modules/catalog/products'
import {
  CreateReviewInput,
  REVIEW_STATUS,
  ReviewModerationService,
  ReviewsService,
} from '@/modules/catalog/reviews'
import type { User } from '@/modules/identity/users'
import { LocalJobsService } from './local-jobs.service'
import { putPhoto, toInput } from './seed.utils'
import type {
  AccountReview,
  DemoAccounts,
  DemoData,
  MissingReview,
  PersonSeed,
  ReadPicture,
} from './demo-data.types'
import { placeOrder } from './orders.seed'

async function findProducts(
  app: INestApplicationContext,
  names: string[],
): Promise<Map<string, Product>> {
  const products = app.get(ProductsService)
  const productByName = new Map<string, Product>()

  for (const name of names) {
    try {
      const product = await products.findBySlug(toSlug(name))

      productByName.set(name, product)
    } catch (error) {
      if (!(error instanceof NotFoundException)) throw error
    }
  }

  return productByName
}

async function uploadReviewPhotos(
  app: INestApplicationContext,
  user: User,
  product: Product,
  { photoCount = 0 }: AccountReview,
  readPicture: ReadPicture,
): Promise<string[]> {
  const reviews = app.get(ReviewsService)
  const fileIds: string[] = []

  for (let number = 1; number <= photoCount; number += 1) {
    const body = await readPicture(`${product.slug}-${number}`)

    const upload = await reviews.createUpload(user, {
      productId: product.id,
      contentType: IMAGE_TYPE.JPEG,
      size: body.byteLength,
    })

    await putPhoto(upload, body)
    await reviews.finishUpload(user.id, upload.id)

    fileIds.push(upload.id)
  }

  return fileIds
}

async function publish(
  app: INestApplicationContext,
  id: string,
  admin: User,
): Promise<void> {
  const reviews = app.get(ReviewModerationService)

  const { items } = await reviews.findPage({
    status: REVIEW_STATUS.PENDING,
    page: 1,
    pageSize: MAX_PAGE_SIZE,
  })

  const pendingReview = items.find((review) => review.id === id)

  if (!pendingReview) throw new Error(`No pending review ${id}`)

  await reviews.moderate(
    id,
    pendingReview.version,
    REVIEW_STATUS.PUBLISHED,
    admin,
  )
}

async function createReview(
  app: INestApplicationContext,
  user: User,
  product: Product,
  seed: AccountReview,
  admin: User,
  readPicture: ReadPicture,
): Promise<void> {
  const reviews = app.get(ReviewsService)
  const photoIds = await uploadReviewPhotos(
    app,
    user,
    product,
    seed,
    readPicture,
  )

  const input = await toInput(CreateReviewInput, {
    productId: product.id,
    rating: seed.rating,
    text: seed.text,
    photoIds,
  })

  const { id } = await reviews.create(user, input)

  await app.get(LocalJobsService).run()

  if (seed.isPublished) {
    await publish(app, id, admin)
    await app.get(LocalJobsService).run()
  }
}

async function seedAccountReviews(
  app: INestApplicationContext,
  user: User,
  person: PersonSeed,
  seeds: AccountReview[],
  admin: User,
  readPicture: ReadPicture,
): Promise<number> {
  const reviews = app.get(ReviewsService)
  const productByName = await findProducts(
    app,
    seeds.map(({ product }) => product),
  )
  const missing: MissingReview[] = []
  const unordered: Product[] = []

  for (const seed of seeds) {
    const product = productByName.get(seed.product)

    if (!product) continue

    const { review, canReview } = await reviews.findMine(user, product.id)

    if (review) continue

    missing.push({ seed, product })

    if (!canReview) unordered.push(product)
  }

  await placeOrder(app, {
    user,
    person,
    products: unordered,
    author: admin,
    isCompleted: true,
  })

  for (const { seed, product } of missing) {
    await createReview(app, user, product, seed, admin, readPicture)
  }

  return missing.length
}

export async function seedReviews(
  app: INestApplicationContext,
  data: DemoData,
  { admin, reviewers }: DemoAccounts,
): Promise<number> {
  const published = data.reviews.flatMap(({ product, reviews }) =>
    reviews.map((review, reviewer) => ({
      ...review,
      product,
      reviewer,
      isPublished: true,
    })),
  )
  const pending = data.pendingReviews.map((review) => ({
    ...review,
    isPublished: false,
  }))
  const all = [...published, ...pending]

  let count = 0

  for (const [index, person] of data.reviewers.entries()) {
    const user = reviewers[index]
    const seeds = all.filter(({ reviewer }) => reviewer === index)

    if (!user || seeds.length === 0) continue

    count += await seedAccountReviews(
      app,
      user,
      person,
      seeds,
      admin,
      data.readPicture,
    )
  }

  return count
}

export async function seedCustomerOrders(
  app: INestApplicationContext,
  data: DemoData,
  { admin, customer }: DemoAccounts,
): Promise<number> {
  const orders = [
    { names: data.customerCompletedProducts, isCompleted: true },
    { names: data.customerOpenProducts, isCompleted: false },
  ]

  let count = 0

  for (const { names, isCompleted } of orders) {
    const productByName = await findProducts(app, names)

    const isCreated = await placeOrder(app, {
      user: customer,
      person: data.customer,
      products: [...productByName.values()],
      author: admin,
      isCompleted,
    })

    if (isCreated) count += 1
  }

  return count
}
