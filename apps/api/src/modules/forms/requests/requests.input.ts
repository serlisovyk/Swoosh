import { Field, InputType } from '@nestjs/graphql'
import { IsEnum, IsOptional } from 'class-validator'
import { PaginationInput } from '@/common/pagination'
import { REQUEST_STATUS, type RequestStatus } from './requests.enums'

@InputType()
export class RequestStatusInput {
  @Field(() => REQUEST_STATUS, { description: 'The status to set' })
  @IsEnum(REQUEST_STATUS)
  status!: RequestStatus
}

@InputType({ isAbstract: true })
export class RequestsInput extends PaginationInput {
  @Field(() => REQUEST_STATUS, {
    nullable: true,
    description: 'Only requests with this status; all without it',
  })
  @IsOptional()
  @IsEnum(REQUEST_STATUS)
  status?: RequestStatus | null
}
