import { Module } from '@nestjs/common'
import { ProductsModule } from '@/modules/catalog/products'
import { ContactRequestsModule } from '@/modules/forms/contact-requests'
import { IndividualOrdersModule } from '@/modules/forms/individual-orders'
import { UsersModule } from '@/modules/identity/users'
import { OrdersModule } from '@/modules/sales/orders'
import { SearchResolver } from './search.resolver'
import { SearchService } from './search.service'

@Module({
  imports: [
    ContactRequestsModule,
    IndividualOrdersModule,
    OrdersModule,
    ProductsModule,
    UsersModule,
  ],
  providers: [SearchResolver, SearchService],
})
export class SearchModule {}
