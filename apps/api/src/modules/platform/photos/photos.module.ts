import { Module } from '@nestjs/common'
import { UploadsModule } from '@/modules/platform/uploads'
import { PhotosService } from './photos.service'

@Module({
  imports: [UploadsModule],
  providers: [PhotosService],
  exports: [PhotosService],
})
export class PhotosModule {}
