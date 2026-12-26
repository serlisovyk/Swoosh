import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { PaymentMethod } from '@/shared/graphql/generated'
import type { CurrentUser } from '@/shared/session'
import { OrderSummary } from '../../components/order-summary'
import { PickupHeading } from '../../components/pickup-heading'
import {
  ACCOUNT_GROUP,
  COMMENT_FIELD,
  CONTACT_GROUP,
  ORDER_CONSENT_FIELD,
  PAYMENT_FIELD,
  SHOP_FIELD,
} from '../../constants'
import type { CheckoutSource, CheckoutValues, PickupShop } from '../../types'
import { splitFullName } from '../full-name'
import { toShopOption } from '../shop-option'
import styles from '../../styles/checkout-form.module.css'

export function createCheckoutFields({
  shops,
  cart,
  user,
}: CheckoutSource): FormItem<CheckoutValues>[] {
  const accountGroups = user ? [] : [ACCOUNT_GROUP]

  return [
    {
      type: FIELD_TYPE.GROUP,
      key: 'fields',
      className: styles.fields,
      fields: [CONTACT_GROUP, ...accountGroups, COMMENT_FIELD],
    },
    {
      type: FIELD_TYPE.GROUP,
      key: 'order',
      className: styles.order,
      'aria-label': 'Your order',
      fields: [
        {
          type: FIELD_TYPE.CONTENT,
          key: 'summary',
          content: <OrderSummary cart={cart} />,
        },
        {
          type: FIELD_TYPE.GROUP,
          key: 'delivery',
          className: styles.delivery,
          fields: [
            {
              type: FIELD_TYPE.CONTENT,
              key: 'pickup',
              content: <PickupHeading />,
            },
            { ...SHOP_FIELD, options: shops.map(toShopOption) },
          ],
        },
        PAYMENT_FIELD,
        ORDER_CONSENT_FIELD,
        { type: FIELD_TYPE.SUBMIT, key: 'submit' },
      ],
    },
  ]
}

export function getCheckoutDefaults(
  shops: PickupShop[],
  user: CurrentUser | undefined,
) {
  const { firstName, lastName } = splitFullName(user?.name ?? '')

  return {
    firstName,
    lastName,
    email: user?.email,
    phone: user?.phone ?? '',
    shopId: shops[0]?.id,
    paymentMethod: PaymentMethod.CARD_ON_RECEIPT,
  }
}
