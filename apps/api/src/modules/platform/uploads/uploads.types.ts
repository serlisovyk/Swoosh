import { Field, ID, ObjectType } from '@nestjs/graphql'
import type { files } from './uploads.tables'

export type FileRow = typeof files.$inferSelect

export type NewFileRow = typeof files.$inferInsert

@ObjectType()
export class Upload {
  @Field(() => ID)
  id!: string

  @Field()
  url!: string
}

@ObjectType()
export class UploadedFile {
  @Field(() => ID)
  id!: string

  @Field()
  url!: string
}
