import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { REQUEST_STATUS, type RequestStatus } from './requests.enums'

@ObjectType({ isAbstract: true })
export class NotedRequestModel {
  @Field(() => String, {
    nullable: true,
    description:
      'What the staff noted about the request, never shown to its sender; null when nothing',
  })
  note!: string | null

  @Field(() => Int, {
    description:
      'Grows with each save of the note; a change of the note takes it',
  })
  noteVersion!: number
}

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

@ObjectType()
export class GuestRequest {
  @Field(() => ID, { description: 'The UUID of the request' })
  id!: string

  @Field({ description: 'When the request was sent' })
  createdAt!: Date

  @Field(() => REQUEST_STATUS, {
    description: 'Where the work on the request stands',
  })
  status!: RequestStatus
}

@ObjectType()
export class GuestRequestsPage extends RequestsPageModel {
  @Field(() => [GuestRequest], {
    description: 'The requests of this page, the newest first',
  })
  items!: GuestRequest[]
}
