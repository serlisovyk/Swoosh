import { Heading, RadioGroup } from '@swoosh/ui'
import type { ShopChoiceProps } from '../../../types'
import styles from './pickup-shop-choice.module.css'

export function PickupShopChoice({
  shops,
  values,
  fieldMessages,
}: ShopChoiceProps) {
  const { shopId = shops[0]?.id } = values

  const options = shops.map(({ id, name, address, openingHours }) => ({
    value: id,
    label: `${name}, ${address}. ${openingHours}`,
  }))

  return (
    <div className={styles.delivery}>
      <Heading level={3} className={styles.title}>
        Delivery:
      </Heading>
      <p className={styles.way}>
        <span>Pickup from a shop</span> <span>Free</span>
      </p>
      <RadioGroup
        label="Shop"
        isLabelHidden
        name="shopId"
        options={options}
        defaultValue={shopId}
        error={fieldMessages.shopId}
      />
    </div>
  )
}
