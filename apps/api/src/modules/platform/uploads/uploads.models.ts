import { Field, ID, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class Upload {
  @Field(() => ID, {
    description: 'The UUID of the file, to finish the upload with',
  })
  id!: string

  @Field({
    description:
      'A signed link to PUT the file to, with its type and size; valid for 5 minutes',
  })
  url!: string
}

@ObjectType()
export class UploadedFile {
  @Field(() => ID, { description: 'The UUID of the file' })
  id!: string

  @Field({ description: 'The public address of the file' })
  url!: string
}
