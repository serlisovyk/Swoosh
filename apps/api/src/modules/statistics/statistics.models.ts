import { Field, Float, Int, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class Attention {
  @Field(() => Int, { description: 'Orders that are not sent yet' })
  processingOrderCount!: number

  @Field(() => Int, {
    description: 'Orders whose money could not be returned',
  })
  failedRefundCount!: number

  @Field(() => Int, { description: 'Reviews that wait for a check' })
  pendingReviewCount!: number

  @Field(() => Int, { description: 'New requests for an individual order' })
  newIndividualOrderCount!: number

  @Field(() => Int, { description: 'New messages of the contact form' })
  newContactRequestCount!: number

  @Field(() => Int, {
    description:
      'Products on sale with 1 to 10 pairs left, of all sizes and colors together',
  })
  lowStockProductCount!: number

  @Field(() => Int, { description: 'Products on sale with no pairs left' })
  soldOutProductCount!: number
}

@ObjectType()
export class StatisticsTotals {
  @Field(() => Int, {
    description:
      'Orders placed and kept: not cancelled, and their money not returned or on its way back',
  })
  orderCount!: number

  @Field(() => Float, {
    description:
      'What these orders cost together, delivery and promo codes included, in whole cents',
  })
  revenue!: number

  @Field(() => Int, {
    description:
      'Requests for an individual order and messages of the contact form, without SPAM',
  })
  requestCount!: number
}

@ObjectType()
export class StatisticsDay extends StatisticsTotals {
  @Field({ description: 'The day in UTC, such as 2027-01-01' })
  date!: string
}

@ObjectType()
export class Statistics {
  @Field(() => [StatisticsDay], {
    description: 'Each of the days, the oldest first and today the last',
  })
  days!: StatisticsDay[]

  @Field(() => StatisticsTotals, { description: 'The sums of these days' })
  totals!: StatisticsTotals

  @Field(() => StatisticsTotals, {
    description:
      'The sums of as many days before, the last of them up to the present time of day',
  })
  previousTotals!: StatisticsTotals
}
