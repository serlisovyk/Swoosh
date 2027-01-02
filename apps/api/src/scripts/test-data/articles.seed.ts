import type { INestApplicationContext } from '@nestjs/common'
import { BlogService } from '@/modules/blog'
import { uploadPhoto } from './seed.utils'
import type { ArticleSeed } from './test-data.types'

export async function seedArticles(
  app: INestApplicationContext,
  seeds: ArticleSeed[],
): Promise<void> {
  const blog = app.get(BlogService)

  for (const { coverAlt, publishedAt, ...fields } of seeds) {
    const fileId = await uploadPhoto(app)
    const cover = { fileId, alt: coverAlt }

    const article = await blog.create({ ...fields, cover }, null)

    if (publishedAt) {
      await blog.publish(article.id, new Date(publishedAt), null)
    }
  }
}
