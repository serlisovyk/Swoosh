import { ArgsType, Field, Int } from '@nestjs/graphql'
import { IsInt, Max, Min } from 'class-validator'
import { STATISTICS_DAYS_MAX } from './statistics.constants'

@ArgsType()
export class StatisticsArgs {
  @Field(() => Int, {
    description: 'How many days, today the last of them, from 1 to 366',
  })
  @IsInt()
  @Min(1)
  @Max(STATISTICS_DAYS_MAX)
  days!: number
}
