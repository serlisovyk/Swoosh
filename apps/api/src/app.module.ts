import { Module } from '@nestjs/common'
import { AppResolver } from './app.resolver.js'
import { AppController } from './app.controller.js'
import { ConfigModule } from './common/config/index.js'
import { DatabaseModule } from './common/database/index.js'
import { ErrorsModule } from './common/errors/index.js'
import { GraphqlModule } from './common/graphql/index.js'
import { ValidationModule } from './common/validation/index.js'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    ErrorsModule,
    ValidationModule,
    GraphqlModule,
  ],
  controllers: [AppController],
  providers: [AppResolver],
})
export class AppModule {}
