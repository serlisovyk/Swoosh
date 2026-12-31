import { Injectable } from '@nestjs/common'
import { asc } from 'drizzle-orm'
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

  findShops(): Promise<PickupShopRow[]> {
    return this.databaseService.db
      .select()
      .from(pickupShops)
      .orderBy(asc(pickupShops.createdAt), asc(pickupShops.id))
      .limit(PICKUP_SHOPS_LIMIT)
  }
}
