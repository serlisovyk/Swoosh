import { Logger, type INestApplicationContext } from '@nestjs/common'
import { PromoCodeInput, PromoCodesService } from '@/modules/sales/promo-codes'
import { createMissing, toInput } from './seed.utils'
import type { DemoData } from './demo-data.types'
import { seedAccounts } from './accounts.seed'
import { seedArticles } from './articles.seed'
import { seedCategories } from './categories.seed'
import { seedProducts } from './products.seed'
import { seedCustomerOrders, seedReviews } from './reviews.seed'

const logger = new Logger('DemoData')

export async function seedDemoData(
  app: INestApplicationContext,
  data: DemoData,
  password: string | undefined,
): Promise<void> {
  const accounts = await seedAccounts(app, data, password)
  const categoryIds = await seedCategories(app, data.categories)

  const products = await seedProducts(
    app,
    data.categories,
    categoryIds,
    data.photoFolder,
  )
  logger.log(`Products created: ${products}`)

  const articles = await seedArticles(app, data.articles, data.photoFolder)
  logger.log(`Articles created: ${articles}`)

  const reviews = await seedReviews(app, data, accounts)
  logger.log(`Reviews created: ${reviews}`)

  const orders = await seedCustomerOrders(app, data, accounts)
  logger.log(`Orders of the customer created: ${orders}`)

  const promoCode = await toInput(PromoCodeInput, data.promoCode)

  await createMissing(() => app.get(PromoCodesService).create(promoCode))
}
