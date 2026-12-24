import { Module } from '@nestjs/common'
import { ConfigModule } from '@/common/config'
import { DatabaseModule } from '@/common/database'
import { EmailModule } from '@/common/email'
import { ErrorsModule } from '@/common/errors'
import { GraphqlModule } from '@/common/graphql'
import { JobsModule } from '@/common/jobs'
import { StorageModule } from '@/common/storage'
import { ThrottlerModule } from '@/common/throttler'
import { ValidationModule } from '@/common/validation'
import { AccountModule } from '@/modules/account'
import { AuthModule } from '@/modules/auth'
import { BlogModule } from '@/modules/blog'
import { CartModule } from '@/modules/cart'
import { CategoriesModule } from '@/modules/categories'
import { ContactRequestsModule } from '@/modules/contact-requests'
import { DeliveryModule } from '@/modules/delivery'
import { FavoritesModule } from '@/modules/favorites'
import { IndividualOrdersModule } from '@/modules/individual-orders'
import { NewsletterModule } from '@/modules/newsletter'
import { OrdersModule } from '@/modules/orders'
import { PaymentsModule } from '@/modules/payments'
import { ProductsModule } from '@/modules/products'
import { PromoCodesModule } from '@/modules/promo-codes'
import { ReviewsModule } from '@/modules/reviews'
import { SystemModule } from '@/modules/system'
import { UploadsModule } from '@/modules/uploads'
import { UsersModule } from '@/modules/users'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    JobsModule,
    StorageModule,
    EmailModule,
    ErrorsModule,
    ValidationModule,
    GraphqlModule,
    ThrottlerModule,
    SystemModule,
    UsersModule,
    AuthModule,
    AccountModule,
    CategoriesModule,
    ProductsModule,
    UploadsModule,
    DeliveryModule,
    ContactRequestsModule,
    IndividualOrdersModule,
    BlogModule,
    FavoritesModule,
    CartModule,
    NewsletterModule,
    PromoCodesModule,
    OrdersModule,
    PaymentsModule,
    ReviewsModule,
  ],
})
export class AppModule {}
