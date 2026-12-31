import { Module } from '@nestjs/common'
import { AuthModule } from '@/modules/identity/auth'
import { UsersModule } from '@/modules/identity/users'
import { StaffResolver } from './staff.resolver'
import { StaffInvitationsService } from './staff-invitations.service'
import { StaffService } from './staff.service'
import { StaffRepository } from './staff.repository'

@Module({
  imports: [UsersModule, AuthModule],
  providers: [
    StaffResolver,
    StaffService,
    StaffInvitationsService,
    StaffRepository,
  ],
})
export class StaffModule {}
