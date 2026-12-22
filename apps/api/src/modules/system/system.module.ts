import { Module } from '@nestjs/common'
import { SystemResolver } from './system.resolver'
import { SystemService } from './system.service'
import { SystemRepository } from './system.repository'

@Module({
  providers: [SystemResolver, SystemService, SystemRepository],
})
export class SystemModule {}
