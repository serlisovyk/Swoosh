import { Field, InputType, OmitType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsEnum, IsOptional, MaxLength } from 'class-validator'
import { EMAIL_MAX_LENGTH } from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { StaffNoteInput } from '@/common/staff-note'
import { trimText } from '@/shared/utils'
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
    description: 'Only requests with this status; null gives all except SPAM',
  })
  @IsOptional()
  @IsEnum(REQUEST_STATUS)
  status?: RequestStatus | null

  @Field(() => String, {
    nullable: true,
    description:
      'A part of the name or the email, for an individual order also of the phone; null for all',
  })
  @Transform(({ value }) => trimText(value))
  @IsOptional()
  @MaxLength(EMAIL_MAX_LENGTH)
  search?: string | null
}

@InputType()
export class RequestNoteInput extends StaffNoteInput {}

@InputType()
export class GuestRequestsInput extends OmitType(RequestsInput, [
  'search',
] as const) {}
