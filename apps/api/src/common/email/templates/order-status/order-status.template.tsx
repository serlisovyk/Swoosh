import { Button, Link, Text } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import type { OrderStatusTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function OrderStatusTemplate({
  number,
  status,
  orderUrl,
  shopUrl,
}: OrderStatusTemplateProps) {
  return (
    <LayoutTemplate>
      <Text>
        Your order #{number} is now {status}.
      </Text>
      <Button href={orderUrl} style={BUTTON_STYLE}>
        View order
      </Button>
      <Text>
        <Link href={shopUrl}>Go to {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
