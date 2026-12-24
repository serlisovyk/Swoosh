import { Module } from '@nestjs/common'
import { AccountModule } from '@/modules/identity/account'
import { AuthModule } from '@/modules/identity/auth'
import { UsersModule } from '@/modules/identity/users'

@Module({
  imports: [UsersModule, AuthModule, AccountModule],
})
export class IdentityModule {}
