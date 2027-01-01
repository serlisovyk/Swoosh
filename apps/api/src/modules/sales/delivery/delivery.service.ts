import { Injectable } from '@nestjs/common'
import { ShopService } from '@/modules/platform/shop'
import type { Delivery } from './delivery.models'

@Injectable()
export class DeliveryService {
  constructor(private readonly shopService: ShopService) {}

  async find(): Promise<Delivery> {
    const [shops, { courierPrice, freeCourierFrom }] = await Promise.all([
      this.shopService.findOpenShops(),
      this.shopService.findSettings(),
    ])

    return { shops, courierPrice, freeCourierFrom }
  }
}
