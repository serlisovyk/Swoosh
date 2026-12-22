import { Field, ObjectType } from '@nestjs/graphql'
import type { PROBE_SIZE } from './probe.constants.js'

export type ProbeSize = (typeof PROBE_SIZE)[keyof typeof PROBE_SIZE]

@ObjectType()
export class ProbeNode {
  @Field()
  name!: string
}
