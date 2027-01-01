import { Query, Resolver } from '@nestjs/graphql'
import { Public } from '@/common/access'
import { SystemService } from './system.service'
import { SystemInfo } from './system.models'

@Resolver()
export class SystemResolver {
  constructor(private readonly systemService: SystemService) {}

  @Public()
  @Query(() => SystemInfo, {
    description:
      'The version of the API and the state of the database; open to anyone',
  })
  system(): Promise<SystemInfo> {
    return this.systemService.getSystemInfo()
  }
}
