import { Field, Float, Int, ObjectType } from '@nestjs/graphql'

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
