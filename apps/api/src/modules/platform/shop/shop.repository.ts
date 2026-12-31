import { Injectable } from '@nestjs/common'
import { and, asc, eq, inArray, isNull } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { pickupShops, shopSettings } from './shop.tables'
import { PICKUP_SHOPS_LIMIT } from './shop.constants'
import type { PickupShopRow, ShopSettingsRow } from './shop.types'

@Injectable()
export class ShopRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findSettings(
    transaction?: Transaction,
  ): Promise<ShopSettingsRow | undefined> {
    const executor = transaction ?? this.databaseService.db

    const [settings] = await executor.select().from(shopSettings)

    return settings
  }

  async findOpenShop(
    id: string,
    transaction?: Transaction,
  ): Promise<PickupShopRow | undefined> {
    const executor = transaction ?? this.databaseService.db
    const isOpenShop = and(eq(pickupShops.id, id), isNull(pickupShops.closedAt))

    const [shop] = await executor.select().from(pickupShops).where(isOpenShop)

    return shop
  }

  findOpenShopsByIds(
    ids: string[],
    transaction?: Transaction,
  ): Promise<PickupShopRow[]> {
    const executor = transaction ?? this.databaseService.db
    const isOpenShop = and(
      inArray(pickupShops.id, ids),
      isNull(pickupShops.closedAt),
    )

    return executor.select().from(pickupShops).where(isOpenShop)
  }

  findOpenShops(): Promise<PickupShopRow[]> {
    return this.databaseService.db
      .select()
      .from(pickupShops)
      .where(isNull(pickupShops.closedAt))
      .orderBy(asc(pickupShops.createdAt), asc(pickupShops.id))
      .limit(PICKUP_SHOPS_LIMIT)
  }

  findShops(): Promise<PickupShopRow[]> {
    return this.databaseService.db
      .select()
      .from(pickupShops)
      .orderBy(asc(pickupShops.createdAt), asc(pickupShops.id))
      .limit(PICKUP_SHOPS_LIMIT)
  }
}
