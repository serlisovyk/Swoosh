import { Module } from '@nestjs/common'
import { SystemResolver } from './system.resolver'
import { SystemController } from './system.controller'
import { SystemService } from './system.service'
import { SystemRepository } from './system.repository'

@Module({
  controllers: [SystemController],
  providers: [SystemResolver, SystemService, SystemRepository],
})
export class SystemModule {}
