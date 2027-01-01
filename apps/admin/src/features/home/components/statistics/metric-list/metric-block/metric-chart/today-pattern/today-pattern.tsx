import { STRIPE_SIZE } from '../../../../../../constants'
import type { TodayPatternProps } from '../../../../../../types'

export function TodayPattern({ id }: TodayPatternProps) {
  return (
    <defs>
      <pattern
        id={id}
        width={STRIPE_SIZE}
        height={STRIPE_SIZE}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect
          width={STRIPE_SIZE}
          height={STRIPE_SIZE}
          fill="var(--color-white)"
        />
        <rect
          width={STRIPE_SIZE / 2}
          height={STRIPE_SIZE}
          fill="var(--color-blue)"
        />
      </pattern>
    </defs>
  )
}
