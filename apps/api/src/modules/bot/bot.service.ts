import { Injectable } from '@nestjs/common'
import { ReviewsService } from '@/modules/catalog/reviews'
import { IndividualOrdersService } from '@/modules/forms/individual-orders'
import { UsersService } from '@/modules/identity/users'
import { OrderTotalsService } from '@/modules/sales/orders'
import { toDayStart } from '@/shared/utils'
import { toPendingText, toTodayText } from './bot.utils'

@Injectable()
export class BotService {
  constructor(
    private readonly orderTotalsService: OrderTotalsService,
    private readonly usersService: UsersService,
    private readonly reviewsService: ReviewsService,
    private readonly individualOrdersService: IndividualOrdersService,
  ) {}

  async describeToday(): Promise<string> {
    const since = toDayStart(new Date())

    const [orderTotals, registrations] = await Promise.all([
      this.orderTotalsService.sumSince(since),
      this.usersService.countCreatedSince(since),
    ])

    return toTodayText(orderTotals, registrations)
  }

  async describePending(): Promise<string> {
    const [reviews, individualOrders] = await Promise.all([
      this.reviewsService.countPending(),
      this.individualOrdersService.countNew(),
    ])

    return toPendingText(reviews, individualOrders)
  }
}
