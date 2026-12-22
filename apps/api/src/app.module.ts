import { Module } from '@nestjs/common'
import { ConfigModule } from '@/common/config'
import { DatabaseModule } from '@/common/database'
import { ErrorsModule } from '@/common/errors'
import { GraphqlModule } from '@/common/graphql'
import { ValidationModule } from '@/common/validation'
import { SystemModule } from '@/modules/system'
import { UsersModule } from '@/modules/users'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    ErrorsModule,
    ValidationModule,
    GraphqlModule,
    SystemModule,
    UsersModule,
  ],
})
export class AppModule {}
