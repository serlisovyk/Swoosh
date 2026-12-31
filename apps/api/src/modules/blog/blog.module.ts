import { Module } from '@nestjs/common'
import { PhotosModule } from '@/modules/platform/photos'
import { BlogResolver } from './blog.resolver'
import { BlogService } from './blog.service'
import { BlogRepository } from './blog.repository'
import { ArticlesJournalService } from './journal'
import { ArticlePhotosService, ArticlePhotosRepository } from './photos'

@Module({
  imports: [PhotosModule],
  providers: [
    BlogResolver,
    BlogService,
    ArticlePhotosService,
    ArticlesJournalService,
    BlogRepository,
    ArticlePhotosRepository,
  ],
  exports: [BlogService],
})
export class BlogModule {}
