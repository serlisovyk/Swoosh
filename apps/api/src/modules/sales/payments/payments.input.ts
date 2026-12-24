import { Field, ID, InputType } from '@nestjs/graphql'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator'
import { ORDER_TOKEN_MAX_LENGTH } from '@/modules/sales/orders'

@InputType()
export class PayOrderInput {
  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID()
  orderId?: string | null

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(ORDER_TOKEN_MAX_LENGTH)
  token?: string | null

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID()
  requestId?: string | null
}

export class RefundJobData {
  @IsUUID()
  paymentId!: string
}
