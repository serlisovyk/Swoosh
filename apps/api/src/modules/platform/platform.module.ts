import { Module } from '@nestjs/common'
import { JournalModule } from '@/modules/platform/journal'
import { NotificationsModule } from '@/modules/platform/notifications'
import { ShopModule } from '@/modules/platform/shop'
import { SystemModule } from '@/modules/platform/system'
import { UploadsModule } from '@/modules/platform/uploads'

@Module({
  imports: [
    JournalModule,
    NotificationsModule,
    ShopModule,
    SystemModule,
    UploadsModule,
  ],
})
export class PlatformModule {}
