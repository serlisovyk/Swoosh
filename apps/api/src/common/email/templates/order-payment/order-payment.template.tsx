import { Button, Link, Text } from 'react-email'
import { formatPrice, SHOP_NAME } from '@swoosh/shared'
import { PAYMENT_LETTER } from '../../email.constants'
import type { OrderPaymentTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function OrderPaymentTemplate({
  number,
  total,
  event,
  orderUrl,
  shopUrl,
}: OrderPaymentTemplateProps) {
  return (
    <LayoutTemplate>
      {event === PAYMENT_LETTER.PAID && (
        <Text>
          We received your payment of {formatPrice(total)} for order #{number}.
        </Text>
      )}
      {event === PAYMENT_LETTER.REFUNDED && (
        <Text>
          We returned {formatPrice(total)} for order #{number}. Your bank may
          take a few days to show it.
        </Text>
      )}

      <Button href={orderUrl} style={BUTTON_STYLE}>
        View order
      </Button>
      <Text>
        <Link href={shopUrl}>Go to {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
