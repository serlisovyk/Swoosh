import { Field, ID, ObjectType } from '@nestjs/graphql'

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
