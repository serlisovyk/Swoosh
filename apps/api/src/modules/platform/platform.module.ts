import { Module } from '@nestjs/common'
import { JournalModule } from '@/modules/platform/journal'
import { SystemModule } from '@/modules/platform/system'
import { UploadsModule } from '@/modules/platform/uploads'

@Module({
  imports: [JournalModule, SystemModule, UploadsModule],
})
export class PlatformModule {}
