import { Module } from '@nestjs/common'
import { UsersModule } from '@/modules/users'
import { AuthResolver } from './auth.resolver'
import { AuthService } from './auth.service'
import { AuthRepository } from './auth.repository'

@Module({
  imports: [UsersModule],
  providers: [AuthResolver, AuthService, AuthRepository],
})
export class AuthModule {}
