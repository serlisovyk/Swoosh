import { Module } from '@nestjs/common'
import { ConfigModule } from '@/common/config'
import { DatabaseModule } from '@/common/database'
import { EmailModule } from '@/common/email'
import { ErrorsModule } from '@/common/errors'
import { GraphqlModule } from '@/common/graphql'
import { JobsModule } from '@/common/jobs'
import { StorageModule } from '@/common/storage'
import { TelegramModule } from '@/common/telegram'
import { ThrottlerModule } from '@/common/throttler'
import { ValidationModule } from '@/common/validation'
import { BlogModule } from '@/modules/blog'
import { BotModule } from '@/modules/bot'
import { CatalogModule } from '@/modules/catalog'
import { FormsModule } from '@/modules/forms'
import { IdentityModule } from '@/modules/identity'
import { PlatformModule } from '@/modules/platform'
import { SalesModule } from '@/modules/sales'
import { SearchModule } from '@/modules/search'
import { StatisticsModule } from '@/modules/statistics'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    JobsModule,
    StorageModule,
    EmailModule,
    TelegramModule,
    ErrorsModule,
    ValidationModule,
    GraphqlModule,
    ThrottlerModule,
    PlatformModule,
    IdentityModule,
    CatalogModule,
    SalesModule,
    FormsModule,
    BlogModule,
    BotModule,
    SearchModule,
    StatisticsModule,
  ],
})
export class AppModule {}
