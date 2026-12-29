import { InputType } from '@nestjs/graphql'
import { PaginationInput } from '@/common/pagination'

@InputType()
export class NotificationsInput extends PaginationInput {}
