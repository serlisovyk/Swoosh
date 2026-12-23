import { Module } from '@nestjs/common'
import { UploadsResolver } from './uploads.resolver'
import { UploadsService } from './uploads.service'
import { UploadsRepository } from './uploads.repository'

@Module({
  providers: [UploadsResolver, UploadsService, UploadsRepository],
  exports: [UploadsService],
})
export class UploadsModule {}
