import { InputType } from '@nestjs/graphql'
import { PaginationInput } from '@/common/pagination'

@InputType()
export class CustomerOrdersInput extends PaginationInput {}
