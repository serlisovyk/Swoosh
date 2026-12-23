import { applyDecorators } from '@nestjs/common'
import { Field } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, MaxLength } from 'class-validator'
import { ADDRESS_MAX_LENGTH } from '@swoosh/shared'
import { trimText } from '@/shared/utils'

export function AddressField(): PropertyDecorator {
  return applyDecorators(
    Field(() => String, { nullable: true }),
    Transform(({ value }) => trimText(value)),
    IsOptional(),
    IsNotEmpty(),
    MaxLength(ADDRESS_MAX_LENGTH),
  )
}
