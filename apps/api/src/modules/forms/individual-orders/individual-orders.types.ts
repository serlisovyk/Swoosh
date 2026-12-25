import { registerEnumType } from '@nestjs/graphql'
import { INDIVIDUAL_ORDER_STATUS } from './individual-orders.constants'

export type IndividualOrderStatus =
  (typeof INDIVIDUAL_ORDER_STATUS)[keyof typeof INDIVIDUAL_ORDER_STATUS]

registerEnumType(INDIVIDUAL_ORDER_STATUS, { name: 'IndividualOrderStatus' })
