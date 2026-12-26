import { Module } from '@nestjs/common'
import { ReviewsModule } from '@/modules/catalog/reviews'
import { IndividualOrdersModule } from '@/modules/forms/individual-orders'
import { UsersModule } from '@/modules/identity/users'
import { OrdersModule } from '@/modules/sales/orders'
import { BotService } from './bot.service'
import { BotUpdate } from './bot.update'

@Module({
  imports: [IndividualOrdersModule, OrdersModule, ReviewsModule, UsersModule],
  providers: [BotService, BotUpdate],
})
export class BotModule {}
