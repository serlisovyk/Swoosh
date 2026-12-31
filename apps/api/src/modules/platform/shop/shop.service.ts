import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { ShopRepository } from './shop.repository'
import type { AdminPickupShop } from './shop.models'
import { toAdminPickupShop } from './shop.utils'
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

  findOpenShops(): Promise<PickupShopRow[]> {
    return this.shopRepository.findOpenShops()
  }

  async findShops(): Promise<AdminPickupShop[]> {
    const shops = await this.shopRepository.findShops()

    return shops.map(toAdminPickupShop)
  }
}
