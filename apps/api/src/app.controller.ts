import { Controller, Get } from '@nestjs/common'
import { SHOP_NAME } from '@swoosh/shared'
import type { ShopInfo } from './app.types.js'

@Controller()
export class AppController {
  @Get()
  getShopInfo(): ShopInfo {
    return { name: SHOP_NAME }
  }
}
