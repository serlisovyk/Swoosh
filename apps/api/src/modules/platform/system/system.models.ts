import { Field, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class SystemInfo {
  @Field({ description: 'The version of the API' })
  version!: string

  @Field({ description: 'Whether the database answered within 2 seconds' })
  isDatabaseAvailable!: boolean
}
