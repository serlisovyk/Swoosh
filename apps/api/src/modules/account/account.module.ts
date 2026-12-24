import { Module } from '@nestjs/common'
import { CartModule } from '@/modules/cart'
import { OrdersModule } from '@/modules/orders'
import { UsersModule } from '@/modules/users'
import { AccountResolver } from './account.resolver'
import { AccountService } from './account.service'

@Module({
  imports: [CartModule, OrdersModule, UsersModule],
  providers: [AccountResolver, AccountService],
})
export class AccountModule {}
