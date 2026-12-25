import type { INestApplicationContext } from '@nestjs/common'
import { ArticleInput, BlogService } from '@/modules/blog'
import { LocalJobsService } from './local-jobs.service'
import { toAlt, toArticleText, toSlug } from './demo-data.utils'
import { createMissing, toInput, uploadPhoto } from './seed.utils'
import type { ArticleSeed } from './demo-data.types'

async function createArticle(
  app: INestApplicationContext,
  seed: ArticleSeed,
  photoFolder: string,
): Promise<boolean> {
  const blog = app.get(BlogService)
  const { title, summary, topic, paragraphs, pictures = [] } = seed

  const input = await toInput(ArticleInput, {
    title,
    slug: toSlug(title),
    summary,
    topic,
    text: toArticleText(paragraphs, []),
  })

  const created = await createMissing(() => blog.create(input))

  if (!created) return false

  const cover = {
    fileId: await uploadPhoto(app, photoFolder, seed.cover),
    alt: toAlt(seed.cover),
  }

  const photos = await Promise.all(
    pictures.map(async ({ picture, alt }) => ({
      fileId: await uploadPhoto(app, photoFolder, picture),
      alt,
    })),
  )

  const fileIds = photos.map(({ fileId }) => fileId)
  const text = toArticleText(paragraphs, fileIds)

  await blog.update(created.id, { cover, photos, text })
  await app.get(LocalJobsService).run()

  if (seed.publishedAt) {
    await blog.publish(created.id, new Date(seed.publishedAt))
  }

  return true
}

export async function seedArticles(
  app: INestApplicationContext,
  seeds: ArticleSeed[],
  photoFolder: string,
): Promise<number> {
  let count = 0

  for (const seed of seeds) {
    const isCreated = await createArticle(app, seed, photoFolder)

    if (isCreated) count += 1
  }

  return count
}
