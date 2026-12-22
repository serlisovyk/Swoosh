import { HttpException } from '@nestjs/common'
import {
  Args,
  Int,
  Mutation,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql'
import { ProbeInput } from './probe.input.js'
import { PROBE_SECRET } from './probe.constants.js'
import { ProbeNode } from './probe.types.js'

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

  @Mutation(() => String)
  rename(@Args('input') input: ProbeInput): string {
    return `${input.name} ${input.size ?? ''}`.trim()
  }
}
