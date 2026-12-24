import { Field, ObjectType } from '@nestjs/graphql'

export interface Greeting {
  message: string
  version: string
}

@ObjectType()
export class SystemInfo {
  @Field()
  version!: string

  @Field()
  isDatabaseAvailable!: boolean
}
