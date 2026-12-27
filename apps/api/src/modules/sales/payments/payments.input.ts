import { Field, ID, InputType } from '@nestjs/graphql'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator'
import {
  CancellationReasonInput,
  ORDER_TOKEN_MAX_LENGTH,
} from '@/modules/sales/orders'

@InputType()
export class PayOrderInput {
  @Field(() => ID, {
    nullable: true,
    description:
      'The UUID of an own order, for a signed-in user; give one of the three fields',
  })
  @IsOptional()
  @IsUUID()
  orderId?: string | null

  @Field(() => String, {
    nullable: true,
    description:
      'The secret token from the link in a letter; give one of the three fields',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(ORDER_TOKEN_MAX_LENGTH)
  token?: string | null

  @Field(() => ID, {
    nullable: true,
    description:
      'The requestId the order was placed with; give one of the three fields',
  })
  @IsOptional()
  @IsUUID()
  requestId?: string | null
}

@InputType()
export class RefundOrderInput extends CancellationReasonInput {}

export class RefundJobData {
  @IsUUID()
  paymentId!: string
}
