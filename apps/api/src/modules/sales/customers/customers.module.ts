import { Module } from '@nestjs/common'
import { UsersModule } from '@/modules/identity/users'
import { OrdersModule } from '@/modules/sales/orders'
import { CustomersResolver } from './customers.resolver'
import { CustomersService } from './customers.service'

@Module({
  imports: [OrdersModule, UsersModule],
  providers: [CustomersResolver, CustomersService],
})
export class CustomersModule {}
