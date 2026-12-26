import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { Logger, type INestApplicationContext } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import sharp from 'sharp'
import { DatabaseService } from '@/common/database'
import {
  ADMIN,
  CATEGORIES,
  CUSTOMER,
  PROMO_CODE,
  REVIEWERS,
} from '@/scripts/demo-data/data'
import { DemoDataModule } from '@/scripts/demo-data/demo-data.module'
import type { DemoData } from '@/scripts/demo-data/demo-data.types'
import { toPhotoPath, toPhotos } from '@/scripts/demo-data/demo-data.utils'
import { seedDemoData } from '@/scripts/demo-data/seed-demo-data'
import { resetDatabase } from '@tests/support/utils/database.utils'

const names = ['Harbor Low', 'Northwind Runner']

const categories = CATEGORIES.map((category) => ({
  ...category,
  products: category.products.filter(({ name }) => names.includes(name)),
})).filter(({ products }) => products.length > 0)

const data: Omit<DemoData, 'photoFolder'> = {
  categories,
  articles: [
    {
      title: 'A test article',
      cover: 'harbor-low-1',
      topic: 'NEWS',
      publishedAt: '2026-01-10T09:00:00.000Z',
      summary: 'What the test writes.',
      paragraphs: ['One paragraph.', '![A shoe](picture:0)'],
      pictures: [{ picture: 'harbor-low-2', alt: 'A shoe' }],
    },
  ],
  admin: ADMIN,
  customer: CUSTOMER,
  reviewers: REVIEWERS.slice(0, 1),
  reviews: [
    {
      product: 'Harbor Low',
      reviews: [{ rating: 5, text: 'Good.', photoCount: 1 }],
    },
  ],
  pendingReviews: [
    { product: 'Northwind Runner', reviewer: 0, rating: 4, text: 'Fine.' },
  ],
  customerCompletedProducts: ['Harbor Low'],
  customerOpenProducts: ['Northwind Runner'],
  promoCode: PROMO_CODE,
}

async function writePhotos(folder: string): Promise<void> {
  const create = {
    width: 8,
    height: 8,
    channels: 3,
    background: 'red',
  } as const
  const picture = await sharp({ create }).jpeg().toBuffer()

  const paths = categories.flatMap(({ products }) =>
    products.flatMap((product) =>
      toPhotos(product).map((photo) => toPhotoPath(photo.picture) ?? ''),
    ),
  )

  for (const path of paths) {
    await writeFile(join(folder, basename(path)), picture)
  }
}

describe('seedDemoData', () => {
  let app: INestApplicationContext
  let database: DatabaseService
  let photoFolder: string

  beforeAll(async () => {
    photoFolder = await mkdtemp(join(tmpdir(), 'demo-photos-'))
    await writePhotos(photoFolder)

    app = await NestFactory.createApplicationContext(DemoDataModule, {
      logger: false,
    })
    database = app.get(DatabaseService)

    await resetDatabase(database)
  })

  afterAll(async () => {
    await app.close()
    await rm(photoFolder, { recursive: true })
  })

  function seed(): Promise<void> {
    return seedDemoData(app, { ...data, photoFolder }, 'long-enough')
  }

  async function read(query: string): Promise<object[]> {
    const { rows } = await database.db.$client.query<object>(query)

    return rows
  }

  async function readEverything(): Promise<object[][]> {
    const tables = [
      'users',
      'categories',
      'products',
      'product_colors',
      'product_sizes',
      'product_photos',
      'articles',
      'article_photos',
      'files',
      'orders',
      'order_items',
      'cart_items',
      'reviews',
      'review_photos',
      'promo_codes',
    ]

    return Promise.all(
      tables.map((table) => read(`select * from ${table} order by 1, 2`)),
    )
  }

  test('creates the data, and nothing on a second run', async () => {
    const log = jest.spyOn(Logger.prototype, 'log')

    await seed()

    expect(log).not.toHaveBeenCalledWith(
      expect.stringContaining('Telegram message'),
    )

    const first = await readEverything()

    await expect(
      read(`
        select
          (select count(*)::int from products) as products,
          (select count(*)::int from articles) as articles,
          (select count(*)::int from users) as users,
          (select count(*)::int from promo_codes) as "promoCodes",
          (select count(*)::int from product_photos where state <> 'READY')
            as unready
      `),
    ).resolves.toEqual([
      { products: 2, articles: 1, users: 3, promoCodes: 1, unready: 0 },
    ])
    await expect(
      read('select status, count(*)::int from reviews group by 1 order by 1'),
    ).resolves.toEqual([
      { status: 'PENDING', count: 1 },
      { status: 'PUBLISHED', count: 1 },
    ])
    await expect(
      read('select status, count(*)::int from orders group by 1 order by 1'),
    ).resolves.toEqual([
      { status: 'PROCESSING', count: 1 },
      { status: 'COMPLETED', count: 2 },
    ])

    await seed()

    await expect(readEverything()).resolves.toEqual(first)
  })
})
