import type { INestApplicationContext } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { USER_ROLE, UsersService } from '@/modules/identity/users'
import { ADMIN, CUSTOMER, PROMO_CODE } from '@/scripts/demo-data/data'
import { requireAdmin } from '@/scripts/demo-data/demo-admin.utils'
import { DemoDataModule } from '@/scripts/demo-data/demo-data.module'
import { seedDemoData } from '@/scripts/demo-data/seed-demo-data'
import { queryRows, resetDatabase } from '@tests/support/utils/database.utils'

const ADMIN_EMAIL = 'owner@example.com'

const CUSTOMER_EMAIL = 'jane@example.com'

const PASSWORD = 'long-enough'

describe('requireAdmin', () => {
  let app: INestApplicationContext
  let database: DatabaseService
  let users: UsersService

  beforeAll(async () => {
    app = await NestFactory.createApplicationContext(DemoDataModule, {
      logger: false,
    })
    database = app.get(DatabaseService)
    users = app.get(UsersService)

    await resetDatabase(database)

    const admin = { email: ADMIN_EMAIL, password: PASSWORD, name: 'Jane Doe' }
    const customer = { email: CUSTOMER_EMAIL, password: PASSWORD }

    await users.create(admin, USER_ROLE.ADMIN)
    await users.create(customer, USER_ROLE.USER)
  })

  afterAll(async () => {
    await app.close()
  })

  function readAdmins(): Promise<object[]> {
    return queryRows(database, "select * from users where role = 'ADMIN'")
  }

  test.each(['nobody@example.com', CUSTOMER_EMAIL])(
    'refuses %s, who is not an administrator',
    async (email) => {
      await expect(requireAdmin(users, email)).rejects.toThrow(
        'DEMO_ADMIN_EMAIL must name an administrator',
      )
    },
  )

  test('lets the demo data use an administrator who exists', async () => {
    const adminsBefore = await readAdmins()

    await requireAdmin(users, ADMIN_EMAIL)

    const data = {
      categories: [],
      articles: [],
      admin: { ...ADMIN, email: ADMIN_EMAIL },
      customer: CUSTOMER,
      reviewers: [],
      reviews: [],
      pendingReviews: [],
      customerCompletedProducts: [],
      customerOpenProducts: [],
      promoCode: PROMO_CODE,
      readPicture: () => Promise.resolve(Buffer.alloc(0)),
    }

    await seedDemoData(app, data, PASSWORD)

    expect(adminsBefore).toHaveLength(1)
    await expect(readAdmins()).resolves.toEqual(adminsBefore)
  })
})
