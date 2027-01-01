import { Module } from '@nestjs/common'
import { PageTitlesResolver } from './page-titles.resolver'
import { PageTitlesService } from './page-titles.service'
import { PageTitlesRepository } from './page-titles.repository'

@Module({
  providers: [PageTitlesResolver, PageTitlesService, PageTitlesRepository],
  exports: [PageTitlesService],
})
export class PageTitlesModule {}
