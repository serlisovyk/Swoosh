import { Field, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { REQUEST_STATUS, type RequestStatus } from './requests.enums'

@ObjectType()
export class RequestStatusCount {
  @Field(() => REQUEST_STATUS, { description: 'A status' })
  status!: RequestStatus

  @Field(() => Int, { description: 'How many requests have this status' })
  count!: number
}

@ObjectType({ isAbstract: true })
export class RequestsPageModel extends PageModel {
  @Field(() => [RequestStatusCount], {
    description:
      'Every status with its count under the search; the chosen status does not narrow them',
  })
  statusCounts!: RequestStatusCount[]
}
