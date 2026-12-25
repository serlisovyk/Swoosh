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
  @Mutation(() => Upload)
  createUpload(@Args('input') input: UploadInput): Promise<Upload> {
    return this.uploadsService.createUpload(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => UploadedFile)
  finishUpload(@IdArg() id: string): Promise<UploadedFile> {
    return this.uploadsService.finishUpload(id)
  }
}
