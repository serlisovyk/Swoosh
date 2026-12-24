import { Module } from '@nestjs/common'
import { PhotosModule } from '@/modules/platform/photos'
import { BlogResolver } from './blog.resolver'
import { ArticlePhotosService } from './article-photos.service'
import { BlogService } from './blog.service'
import { ArticlePhotosRepository } from './article-photos.repository'
import { BlogRepository } from './blog.repository'

@Module({
  imports: [PhotosModule],
  providers: [
    BlogResolver,
    BlogService,
    ArticlePhotosService,
    BlogRepository,
    ArticlePhotosRepository,
  ],
})
export class BlogModule {}
