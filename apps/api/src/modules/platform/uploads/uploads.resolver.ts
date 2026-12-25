import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { IdArg } from '@/common/graphql'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { UploadsService } from './uploads.service'
import { UploadInput } from './uploads.input'
import { Upload, UploadedFile } from './uploads.models'

@Resolver()
export class UploadsResolver {
  constructor(private readonly uploadsService: UploadsService) {}

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Upload, {
    description:
      'Gives a link to send a picture to; for administrators. A file that nothing uses is removed after a day',
  })
  createUpload(
    @Args('input', { description: 'The type and the size of the file' })
    input: UploadInput,
  ): Promise<Upload> {
    return this.uploadsService.createUpload(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => UploadedFile, {
    description:
      'Checks the sent file against its type and size and makes it usable; for administrators',
  })
  finishUpload(@IdArg() id: string): Promise<UploadedFile> {
    return this.uploadsService.finishUpload(id)
  }
}
