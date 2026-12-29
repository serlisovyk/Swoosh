import { Field, InputType } from '@nestjs/graphql'
import { IsEnum } from 'class-validator'
import { REQUEST_STATUS, type RequestStatus } from './requests.enums'

@InputType()
export class RequestStatusInput {
  @Field(() => REQUEST_STATUS, { description: 'The status to set' })
  @IsEnum(REQUEST_STATUS)
  status!: RequestStatus
}
