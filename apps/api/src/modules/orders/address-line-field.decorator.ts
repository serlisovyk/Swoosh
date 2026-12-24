import { applyDecorators } from '@nestjs/common'
import { Field } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsNotEmpty, MaxLength } from 'class-validator'
import { ADDRESS_MAX_LENGTH } from '@swoosh/shared'
import { trimText } from '@/shared/utils'

export function AddressLineField(): PropertyDecorator {
  return applyDecorators(
    Field(),
    Transform(({ value }) => trimText(value)),
    IsNotEmpty(),
    MaxLength(ADDRESS_MAX_LENGTH),
  )
}
