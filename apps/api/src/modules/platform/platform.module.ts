import { Module } from '@nestjs/common'
import { JournalModule } from '@/modules/platform/journal'
import { NotificationsModule } from '@/modules/platform/notifications'
import { SystemModule } from '@/modules/platform/system'
import { UploadsModule } from '@/modules/platform/uploads'

@Module({
  imports: [JournalModule, NotificationsModule, SystemModule, UploadsModule],
})
export class PlatformModule {}
