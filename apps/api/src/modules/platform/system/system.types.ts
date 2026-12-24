import { Field, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class SystemInfo {
  @Field()
  version!: string

  @Field()
  isDatabaseAvailable!: boolean
}
