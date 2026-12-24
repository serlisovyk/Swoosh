import { Module } from '@nestjs/common'
import { ReviewsModule } from '@/modules/catalog/reviews'
import { UsersModule } from '@/modules/identity/users'
import { CartModule } from '@/modules/sales/cart'
import { OrdersModule } from '@/modules/sales/orders'
import { AccountResolver } from './account.resolver'
import { AccountService } from './account.service'

@Module({
  imports: [CartModule, OrdersModule, ReviewsModule, UsersModule],
  providers: [AccountResolver, AccountService],
})
export class AccountModule {}
