import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { BlogService } from './blog.service'
import {
  ArticleInput,
  ArticleSlugArgs,
  ArticlesInput,
  PublishArticleInput,
  UpdateArticleInput,
} from './blog.input'
import {
  Article,
  ArticlePreview,
  ArticlesPage,
  ArticleTopicCount,
} from './blog.models'

@Resolver()
export class BlogResolver {
  constructor(private readonly blogService: BlogService) {}

  @Public()
  @Query(() => ArticlesPage, {
    description: 'The published articles, the newest publication first',
  })
  articles(
    @Args('input', { description: 'The topic and the page' })
    input: ArticlesInput,
  ): Promise<Page<ArticlePreview>> {
    return this.blogService.findPublishedPage(input)
  }

  @Public()
  @Query(() => Article, {
    description:
      'A published article; a draft and a scheduled one are not found',
  })
  article(@Args() { slug }: ArticleSlugArgs): Promise<Article> {
    return this.blogService.findPublishedBySlug(slug)
  }

  @Public()
  @Query(() => [ArticleTopicCount], {
    description: 'Every topic with the number of its published articles',
  })
  articleTopics(): Promise<ArticleTopicCount[]> {
    return this.blogService.countByTopic()
  }

  @Public()
  @Query(() => ArticlesPage, {
    description:
      'Every article, drafts and scheduled ones included, the newest created first; open to anyone, without the text',
  })
  adminArticles(
    @Args('input', { description: 'The topic and the page' })
    input: ArticlesInput,
  ): Promise<Page<ArticlePreview>> {
    return this.blogService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => Article, {
    description: 'Any article, published or not; for administrators',
  })
  adminArticle(@IdArg() id: string): Promise<Article> {
    return this.blogService.findById(id)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article, {
    description:
      'Creates an article, a draft unless publish is true; with a failed photo nothing is saved; for administrators',
  })
  createArticle(
    @Args('input', { description: 'The new article' }) input: ArticleInput,
    @CurrentUser() user: User,
  ): Promise<Article> {
    return this.blogService.create(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article, {
    description:
      'Changes the sent fields of an article, its publication only when publish is true; for administrators',
  })
  updateArticle(
    @IdArg() id: string,
    @Args('input', { description: 'The fields to change' })
    input: UpdateArticleInput,
    @CurrentUser() user: User,
  ): Promise<Article> {
    return this.blogService.update(id, input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article, {
    description:
      'Publishes an article now or at a given moment; for administrators',
  })
  publishArticle(
    @IdArg() id: string,
    @Args('input', { description: 'The moment of publication' }) {
      publishedAt,
    }: PublishArticleInput,
    @CurrentUser() user: User,
  ): Promise<Article> {
    return this.blogService.publish(id, publishedAt, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article, {
    description: 'Makes an article a draft again; for administrators',
  })
  withdrawArticle(
    @IdArg() id: string,
    @CurrentUser() user: User,
  ): Promise<Article> {
    return this.blogService.withdraw(id, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description: 'Deletes an article with its photos; for administrators',
  })
  async deleteArticle(
    @IdArg() id: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    await this.blogService.delete(id, user)

    return true
  }
}
