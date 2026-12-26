import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { formatDeliveryPrice } from '@/features/cart'
import {
  DeliveryMethod,
  PaymentMethod,
  type AddressDataFragment,
} from '@/shared/graphql/generated'
import type { CurrentUser } from '@/shared/session'
import { OrderSummary } from '../../components/order-summary'
import {
  ACCOUNT_GROUP,
  COMMENT_FIELD,
  CONTACT_FIELDS,
  COURIER_ADDRESS_FIELDS,
  NAME_FIELDS,
  ORDER_CONSENT_FIELD,
  PAYMENT_FIELD,
  SAVE_ADDRESS_FIELD,
  SHOP_FIELD,
} from '../../constants'
import type { CheckoutSource, CheckoutValues, PickupShop } from '../../types'
import { toAddressValues } from '../address-values'
import { getDeliveryPrice } from '../delivery-price'
import { splitFullName } from '../full-name'
import { toShopOption } from '../shop-option'
import styles from '../../styles/checkout-form.module.css'

function createDeliveryField({
  delivery,
  cart,
}: CheckoutSource): FormItem<CheckoutValues> {
  const courierPrice = getDeliveryPrice(
    DeliveryMethod.COURIER,
    cart.total,
    delivery,
  )

  return {
    type: FIELD_TYPE.RADIO,
    name: 'deliveryMethod',
    label: 'Delivery:',
    options: [
      {
        value: DeliveryMethod.PICKUP,
        label: 'Pickup from a shop — Free',
        field: { ...SHOP_FIELD, options: delivery.shops.map(toShopOption) },
      },
      {
        value: DeliveryMethod.COURIER,
        label: `Courier — ${formatDeliveryPrice(courierPrice)}`,
      },
    ],
  }
}

export function createCheckoutFields(
  source: CheckoutSource,
): FormItem<CheckoutValues>[] {
  const { delivery, cart, user } = source

  const accountGroups = user ? [] : [ACCOUNT_GROUP]
  const saveFields = user ? [SAVE_ADDRESS_FIELD] : []

  const contactGroup: FormItem<CheckoutValues> = {
    type: FIELD_TYPE.GROUP,
    key: 'contacts',
    className: styles.contacts,
    fields: [
      ...NAME_FIELDS,
      ...COURIER_ADDRESS_FIELDS,
      ...saveFields,
      ...CONTACT_FIELDS,
    ],
  }

  return [
    {
      type: FIELD_TYPE.GROUP,
      key: 'fields',
      className: styles.fields,
      fields: [contactGroup, ...accountGroups, COMMENT_FIELD],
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
          content: ({ deliveryMethod }) => (
            <OrderSummary
              cart={cart}
              delivery={delivery}
              deliveryMethod={deliveryMethod}
            />
          ),
        },
        createDeliveryField(source),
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
  address: AddressDataFragment | undefined,
) {
  const { firstName, lastName } = splitFullName(user?.name ?? '')

  return {
    firstName,
    lastName,
    email: user?.email,
    phone: user?.phone ?? '',
    deliveryMethod: DeliveryMethod.PICKUP,
    address: toAddressValues(address),
    shopId: shops[0]?.id,
    paymentMethod: PaymentMethod.CARD_ON_RECEIPT,
  }
}
