import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { ShopRepository } from './shop.repository'
import type { AdminPickupShop } from './shop.models'
import { toAdminPickupShop, toHoursByShopId } from './shop.utils'
import type { PickupShopRow, ShopSettingsRow } from './shop.types'

@Injectable()
export class ShopService {
  constructor(private readonly shopRepository: ShopRepository) {}

  async findSettings(transaction?: Transaction): Promise<ShopSettingsRow> {
    const settings = await this.shopRepository.findSettings(transaction)

    if (!settings) throw new Error('The settings of the shop are missing')

    return settings
  }

  findOpenShop(
    id: string,
    transaction?: Transaction,
  ): Promise<PickupShopRow | undefined> {
    return this.shopRepository.findOpenShop(id, transaction)
  }

  async findOpeningHours(
    shopIds: (string | null)[],
    transaction?: Transaction,
  ): Promise<Map<string, string>> {
    const ids = [...new Set(shopIds.filter((id) => id !== null))]

    if (ids.length === 0) return new Map()

    const shops = await this.shopRepository.findOpenShopsByIds(ids, transaction)

    return toHoursByShopId(shops)
  }

  findOpenShops(): Promise<PickupShopRow[]> {
    return this.shopRepository.findOpenShops()
  }

  async findShops(): Promise<AdminPickupShop[]> {
    const shops = await this.shopRepository.findShops()

    return shops.map(toAdminPickupShop)
  }
}
