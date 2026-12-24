import { Module } from '@nestjs/common'
import { SystemModule } from '@/modules/platform/system'
import { UploadsModule } from '@/modules/platform/uploads'

@Module({
  imports: [SystemModule, UploadsModule],
})
export class PlatformModule {}
