import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { UsersModule } from '@/modules/identity/users'
import { AuthResolver } from './auth.resolver'
import { AuthService } from './auth.service'
import { EmailChangeService } from './email-change.service'
import { EmailConfirmationService } from './email-confirmation.service'
import { PasswordResetService } from './password-reset.service'
import { AuthRepository } from './auth.repository'
import { AuthGuard } from './auth.guard'

@Module({
  imports: [UsersModule],
  providers: [
    AuthResolver,
    AuthService,
    PasswordResetService,
    EmailConfirmationService,
    EmailChangeService,
    AuthRepository,
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
