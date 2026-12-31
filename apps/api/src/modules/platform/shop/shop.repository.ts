import { Injectable } from '@nestjs/common'
import { and, asc, eq, inArray, isNull } from 'drizzle-orm'
import {
  DatabaseService,
  requireInsertedRow,
  type Transaction,
} from '@/common/database'
import { pickupShops, shopSettings } from './shop.tables'
import { PICKUP_SHOPS_LIMIT } from './shop.constants'
import type {
  NewPickupShopRow,
  PickupShopChanges,
  PickupShopRow,
  ShopSettingsChanges,
  ShopSettingsRow,
} from './shop.types'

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

  async lockSettings(
    transaction: Transaction,
  ): Promise<ShopSettingsRow | undefined> {
    const [settings] = await transaction
      .select()
      .from(shopSettings)
      .for('no key update')

    return settings
  }

  async updateSettings(
    id: string,
    changes: ShopSettingsChanges,
    transaction: Transaction,
  ): Promise<ShopSettingsRow | undefined> {
    const [settings] = await transaction
      .update(shopSettings)
      .set(changes)
      .where(eq(shopSettings.id, id))
      .returning()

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

  async lockOpenShopIds(transaction: Transaction): Promise<string[]> {
    const shops = await transaction
      .select({ id: pickupShops.id })
      .from(pickupShops)
      .where(isNull(pickupShops.closedAt))
      .orderBy(pickupShops.id)
      .for('no key update')

    return shops.map(({ id }) => id)
  }

  async lockShop(
    id: string,
    transaction: Transaction,
  ): Promise<PickupShopRow | undefined> {
    const [shop] = await transaction
      .select()
      .from(pickupShops)
      .where(eq(pickupShops.id, id))
      .for('no key update')

    return shop
  }

  async insertShop(
    row: NewPickupShopRow,
    transaction: Transaction,
  ): Promise<PickupShopRow> {
    const rows = await transaction.insert(pickupShops).values(row).returning()

    return requireInsertedRow(rows, 'pickup shop')
  }

  async updateShop(
    id: string,
    changes: PickupShopChanges,
    transaction: Transaction,
  ): Promise<PickupShopRow | undefined> {
    const [shop] = await transaction
      .update(pickupShops)
      .set(changes)
      .where(eq(pickupShops.id, id))
      .returning()

    return shop
  }
}
