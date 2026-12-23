import { Module } from '@nestjs/common'
import { BlogResolver } from './blog.resolver'
import { BlogService } from './blog.service'
import { BlogRepository } from './blog.repository'

@Module({
  providers: [BlogResolver, BlogService, BlogRepository],
})
export class BlogModule {}
