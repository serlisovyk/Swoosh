import { Module } from '@nestjs/common'
import { UsersModule } from '@/modules/identity/users'
import { StaffResolver } from './staff.resolver'
import { StaffService } from './staff.service'

@Module({
  imports: [UsersModule],
  providers: [StaffResolver, StaffService],
})
export class StaffModule {}
