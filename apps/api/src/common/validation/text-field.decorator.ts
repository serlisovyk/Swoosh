import { applyDecorators } from '@nestjs/common'
import { Field } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, MaxLength } from 'class-validator'
import { trimText } from '@/shared/utils'
import type { TextFieldOptions } from './validation.types'

export function TextField(
  maxLength: number,
  { isOptional = false, description }: TextFieldOptions = {},
): PropertyDecorator {
  const optional = isOptional ? [IsOptional()] : []

  return applyDecorators(
    Field(() => String, { nullable: isOptional, description }),
    Transform(({ value }) => trimText(value)),
    ...optional,
    IsNotEmpty(),
    MaxLength(maxLength),
  )
}
