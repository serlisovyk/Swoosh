import { Button, Link, Text } from 'react-email'
import { formatDate, formatPrice, SHOP_NAME } from '@swoosh/shared'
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
  account,
  orderUrl,
  shopUrl,
}: OrderTemplateProps) {
  const date = formatDate(createdAt)

  return (
    <LayoutTemplate>
      <Text>
        Заказ № {number} от {date} принят.
      </Text>
      {items.map((item) => (
        <Text key={`${item.name}-${item.color}-${item.size}`}>
          {item.name}, {item.color}, размер {item.size}: {item.quantity} ×{' '}
          {formatPrice(item.price)} = {formatPrice(item.sum)}
        </Text>
      ))}
      <Text>Товары: {formatPrice(subtotal)}</Text>
      {discount > 0 && <Text>Скидка: −{formatPrice(discount)}</Text>}
      {promoCode && (
        <Text>
          Промокод {promoCode}: −{formatPrice(promoDiscount)}
        </Text>
      )}
      <Text>Доставка: {formatPrice(deliveryPrice)}</Text>
      <Text>Итого: {formatPrice(total)}</Text>
      <Text>Способ доставки: {delivery}</Text>
      {shop && (
        <Text>
          Магазин: {shop.name}, {shop.address}
        </Text>
      )}
      <Text>Способ оплаты: {payment}</Text>
      {account && <Text>{ORDER_ACCOUNT_SENTENCES[account]}</Text>}
      <Button href={orderUrl} style={BUTTON_STYLE}>
        Открыть заказ
      </Button>
      <Text>
        <Link href={shopUrl}>Перейти в {SHOP_NAME}</Link>
      </Text>
    </LayoutTemplate>
  )
}
