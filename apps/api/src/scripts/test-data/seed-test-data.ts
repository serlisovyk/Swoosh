import type { INestApplicationContext } from '@nestjs/common'
import { PromoCodesService } from '@/modules/sales/promo-codes'
import { LocalJobsService } from './local-jobs.service'
import type { TestShop } from './test-data.types'
import { seedAccounts } from './accounts.seed'
import { seedArticles } from './articles.seed'
import { seedCategories } from './categories.seed'
import { seedReviews } from './reviews.seed'

export async function seedTestData(
  app: INestApplicationContext,
  shop: TestShop,
  password: string,
): Promise<void> {
  const accounts = await seedAccounts(app, shop, password)

  await seedCategories(app, shop.categories)
  await seedArticles(app, shop.articles)
  await seedReviews(app, shop, accounts)
  await app.get(PromoCodesService).create(shop.promoCode, null)

  await app.get(LocalJobsService).run()
}
