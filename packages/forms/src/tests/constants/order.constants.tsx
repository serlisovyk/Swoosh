import { FIELD_TYPE } from '../../constants'
import type { FormItem } from '../../types'
import type { OrderValues } from '../types'

export const ORDER_FIELDS: FormItem<OrderValues>[] = [
  { type: FIELD_TYPE.EMAIL, name: 'email', label: 'Email', required: true },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'Password',
    required: true,
  },
  { type: FIELD_TYPE.CONTENT, key: 'note', content: <p>Between the fields</p> },
  { type: FIELD_TYPE.TEXTAREA, name: 'comment', label: 'Comment' },
  { type: FIELD_TYPE.TEXT, name: 'address.city', label: 'City' },
  {
    type: FIELD_TYPE.RADIO,
    name: 'method',
    label: 'Delivery',
    required: true,
    options: [
      { value: 'pickup', label: 'Pickup' },
      { value: 'courier', label: 'Courier' },
    ],
    messages: { REQUIRED: 'Choose a delivery.' },
  },
  {
    type: FIELD_TYPE.CHECKBOX,
    name: 'consent',
    label: (
      <>
        I accept the <a href="/privacy">privacy policy</a>
      </>
    ),
  },
]
