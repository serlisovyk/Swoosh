import { Args, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { StatisticsService } from './statistics.service'
import { StatisticsArgs } from './statistics.input'
import { Attention, Statistics } from './statistics.models'
import { STATISTICS_LIMIT } from './statistics.constants'

@Resolver()
export class StatisticsResolver {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Public()
  @Throttle({ default: STATISTICS_LIMIT })
  @Query(() => Statistics, {
    description:
      'Orders, their sums and requests of the last days in UTC, and the sums of the days before; no personal data; open to anyone',
  })
  statistics(@Args() { days }: StatisticsArgs): Promise<Statistics> {
    return this.statisticsService.findStatistics(days)
  }

  @Public()
  @Throttle({ default: STATISTICS_LIMIT })
  @Query(() => Attention, {
    description:
      'What waits for the staff, each as a number; no personal data; open to anyone',
  })
  attention(): Promise<Attention> {
    return this.statisticsService.findAttention()
  }
}
