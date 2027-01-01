import type { INestApplicationContext } from '@nestjs/common'
import { toSlug } from '@swoosh/shared'
import { ArticleInput, BlogService } from '@/modules/blog'
import { LocalJobsService } from './local-jobs.service'
import { toAlt, toArticleText } from './demo-data.utils'
import { createMissing, toInput, uploadPhoto } from './seed.utils'
import type { ArticleSeed, DemoData } from './demo-data.types'

async function createArticle(
  app: INestApplicationContext,
  seed: ArticleSeed,
  { categories, readPicture }: DemoData,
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

  const created = await createMissing(() => blog.create(input, null))

  if (!created) return false

  const coverFileId = await uploadPhoto(app, readPicture, seed.cover)

  const cover = {
    fileId: coverFileId,
    alt: toAlt(categories, seed.cover),
  }

  const photos = await Promise.all(
    pictures.map(async ({ picture, alt }) => {
      const fileId = await uploadPhoto(app, readPicture, picture)

      return { fileId, alt }
    }),
  )

  const fileIds = photos.map(({ fileId }) => fileId)
  const text = toArticleText(paragraphs, fileIds)

  await blog.update(created.id, { cover, photos, text }, null)
  await app.get(LocalJobsService).run()

  if (seed.publishedAt) {
    await blog.publish(created.id, new Date(seed.publishedAt), null)
  }

  return true
}

export async function seedArticles(
  app: INestApplicationContext,
  data: DemoData,
): Promise<number> {
  let count = 0

  for (const seed of data.articles) {
    const isCreated = await createArticle(app, seed, data)

    if (isCreated) count += 1
  }

  return count
}
