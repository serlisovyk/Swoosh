import { Module } from '@nestjs/common'
import { ConfigModule } from '@/common/config'
import { DatabaseModule } from '@/common/database'
import { UsersModule } from '@/modules/identity/users'

@Module({
  imports: [ConfigModule, DatabaseModule, UsersModule],
})
export class CreateAdminModule {}
