import { IconButtonLink } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { getCartLinkName } from '../../utils'
import type { CartLinkProps } from '../../types'
import { NavLink } from '../nav-link'

export function CartLink({ pairCount = 0 }: CartLinkProps) {
  return (
    <IconButtonLink
      as={NavLink}
      href={ROUTES.CART}
      icon="handbag"
      count={pairCount}
      aria-label={getCartLinkName(pairCount)}
    />
  )
}
