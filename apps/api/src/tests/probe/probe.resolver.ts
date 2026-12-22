import { HttpException } from '@nestjs/common'
import {
  Args,
  Int,
  Mutation,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Captcha } from '@/common/captcha'
import { ProbeInput } from './probe.input'
import { PROBE_LIMIT, PROBE_SECRET } from './probe.constants'
import { ProbeNode } from './probe.types'

@Resolver(() => ProbeNode)
export class ProbeResolver {
  @Query(() => ProbeNode)
  node(): ProbeNode {
    return { name: 'node' }
  }

  @Query(() => String)
  fail(@Args('status', { type: () => Int }) status: number): string {
    throw new HttpException(`Failed with ${status}`, status)
  }

  @Query(() => String)
  crash(): string {
    throw new Error(PROBE_SECRET)
  }

  @ResolveField(() => String)
  broken(): string {
    throw new Error(PROBE_SECRET)
  }

  @Throttle({ default: PROBE_LIMIT })
  @Mutation(() => String, { nullable: true })
  guess(): string {
    return 'guess'
  }

  @Captcha()
  @Mutation(() => String, { nullable: true })
  subscribe(): string {
    return 'subscribed'
  }

  @Mutation(() => String)
  rename(@Args('input') input: ProbeInput): string {
    return `${input.name} ${input.size ?? ''}`.trim()
  }
}
