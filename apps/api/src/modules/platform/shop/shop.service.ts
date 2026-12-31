import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { ShopRepository } from './shop.repository'
import type { AdminPickupShop } from './shop.models'
import { toAdminPickupShop } from './shop.utils'
import type { ShopSettingsRow } from './shop.types'

@Injectable()
export class ShopService {
  constructor(private readonly shopRepository: ShopRepository) {}

  async findSettings(transaction?: Transaction): Promise<ShopSettingsRow> {
    const settings = await this.shopRepository.findSettings(transaction)

    if (!settings) throw new Error('The settings of the shop are missing')

    return settings
  }

  async findShops(): Promise<AdminPickupShop[]> {
    const shops = await this.shopRepository.findShops()

    return shops.map(toAdminPickupShop)
  }
}
