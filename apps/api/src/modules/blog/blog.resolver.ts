import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE } from '@/modules/identity/users'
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
  @Query(() => ArticlesPage)
  articles(@Args('input') input: ArticlesInput): Promise<Page<ArticlePreview>> {
    return this.blogService.findPublishedPage(input)
  }

  @Public()
  @Query(() => Article)
  article(@Args() { slug }: ArticleSlugArgs): Promise<Article> {
    return this.blogService.findPublishedBySlug(slug)
  }

  @Public()
  @Query(() => [ArticleTopicCount])
  articleTopics(): Promise<ArticleTopicCount[]> {
    return this.blogService.countByTopic()
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => ArticlesPage)
  adminArticles(
    @Args('input') input: ArticlesInput,
  ): Promise<Page<ArticlePreview>> {
    return this.blogService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => Article)
  adminArticle(@IdArg() id: string): Promise<Article> {
    return this.blogService.findById(id)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article)
  createArticle(@Args('input') input: ArticleInput): Promise<Article> {
    return this.blogService.create(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article)
  updateArticle(
    @IdArg() id: string,
    @Args('input') input: UpdateArticleInput,
  ): Promise<Article> {
    return this.blogService.update(id, input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article)
  publishArticle(
    @IdArg() id: string,
    @Args('input') { publishedAt }: PublishArticleInput,
  ): Promise<Article> {
    return this.blogService.publish(id, publishedAt)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Article)
  withdrawArticle(@IdArg() id: string): Promise<Article> {
    return this.blogService.withdraw(id)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean)
  async deleteArticle(@IdArg() id: string): Promise<boolean> {
    await this.blogService.delete(id)

    return true
  }
}
