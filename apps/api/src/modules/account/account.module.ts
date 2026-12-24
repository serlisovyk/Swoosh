import { Module } from '@nestjs/common'
import { CartModule } from '@/modules/cart'
import { OrdersModule } from '@/modules/orders'
import { ReviewsModule } from '@/modules/reviews'
import { UsersModule } from '@/modules/users'
import { AccountResolver } from './account.resolver'
import { AccountService } from './account.service'

@Module({
  imports: [CartModule, OrdersModule, ReviewsModule, UsersModule],
  providers: [AccountResolver, AccountService],
})
export class AccountModule {}
