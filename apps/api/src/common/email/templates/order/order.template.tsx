import { Button, Link, Text } from 'react-email'
import {
  formatDate,
  formatPrice,
  PAYMENT_WAIT_HOURS,
  SHOP_NAME,
} from '@swoosh/shared'
import { ORDER_ACCOUNT_SENTENCES } from '../../email.constants'
import type { OrderTemplateProps } from '../../email.types'
import { BUTTON_STYLE, LayoutTemplate } from '../layout'

export function OrderTemplate({
  number,
  createdAt,
  items,
  subtotal,
  discount,
  promoCode,
  promoDiscount,
  deliveryPrice,
  total,
  delivery,
  payment,
  shop,
  isPaymentDue,
  account,
  orderUrl,
  shopUrl,
}: OrderTemplateProps) {
  const date = formatDate(createdAt)

  return (
    <LayoutTemplate>
      <Text>
        We received your order #{number} on {date}.
      </Text>

      {items.map((item) => (
        <Text key={`${item.name}-${item.color}-${item.size}`}>
          {item.name}, {item.color}, size {item.size}: {item.quantity} ×{' '}
          {formatPrice(item.price)} = {formatPrice(item.sum)}
        </Text>
      ))}

      <Text>Subtotal: {formatPrice(subtotal)}</Text>
      {discount > 0 && <Text>Discount: −{formatPrice(discount)}</Text>}
      {promoCode && (
        <Text>
          Promo code {promoCode}: −{formatPrice(promoDiscount)}
        </Text>
      )}
      <Text>Delivery: {formatPrice(deliveryPrice)}</Text>
      <Text>Total: {formatPrice(total)}</Text>

      <Text>Delivery method: {delivery}</Text>
      {shop && (
        <Text>
          Store: {shop.name}, {shop.address}
        </Text>
      )}

      <Text>Payment method: {payment}</Text>
      {isPaymentDue && (
        <Text>
          Your order is waiting for the payment: pay on its page within{' '}
          {PAYMENT_WAIT_HOURS} hours, or it will be canceled.
        </Text>
      )}
      {account && <Text>{ORDER_ACCOUNT_SENTENCES[account]}</Text>}

      <Button href={orderUrl} style={BUTTON_STYLE}>
        View order
      </Button>
      <Text>
        <Link href={shopUrl}>Go to {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
