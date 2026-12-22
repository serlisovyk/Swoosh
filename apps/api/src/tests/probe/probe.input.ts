import { Field, InputType, registerEnumType } from '@nestjs/graphql'
import { Type } from 'class-transformer'
import {
  ArrayMaxSize,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { PROBE_SIZE } from './probe.constants.js'
import type { ProbeSize } from './probe.types.js'

registerEnumType(PROBE_SIZE, { name: 'ProbeSize' })

@InputType()
export class ProbeItemInput {
  @Field()
  @MaxLength(3)
  code!: string
}

@InputType()
export class ProbeInput {
  @Field()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(5)
  name!: string

  @Field(() => PROBE_SIZE, { nullable: true })
  @IsOptional()
  size?: ProbeSize

  @Field(() => [ProbeItemInput], { nullable: true })
  @IsOptional()
  @ArrayMaxSize(2)
  @ValidateNested({ each: true })
  @Type(() => ProbeItemInput)
  items?: ProbeItemInput[]
}
