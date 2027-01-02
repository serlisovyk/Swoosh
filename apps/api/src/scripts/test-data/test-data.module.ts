import { Module } from '@nestjs/common'
import { ConfigModule } from '@/common/config'
import { DatabaseModule } from '@/common/database'
import { StorageModule } from '@/common/storage'
import { BlogModule } from '@/modules/blog'
import { CategoriesModule } from '@/modules/catalog/categories'
import { ProductsModule } from '@/modules/catalog/products'
import { ReviewsModule } from '@/modules/catalog/reviews'
import { UsersModule } from '@/modules/identity/users'
import { PageTitlesModule } from '@/modules/platform/page-titles'
import { UploadsModule } from '@/modules/platform/uploads'
import { CartModule } from '@/modules/sales/cart'
import { OrdersModule } from '@/modules/sales/orders'
import { PromoCodesModule } from '@/modules/sales/promo-codes'
import { LocalServicesModule } from './local-services.module'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    StorageModule,
    LocalServicesModule,
    UsersModule,
    UploadsModule,
    CategoriesModule,
    ProductsModule,
    BlogModule,
    ReviewsModule,
    CartModule,
    OrdersModule,
    PromoCodesModule,
    PageTitlesModule,
  ],
})
export class TestDataModule {}
