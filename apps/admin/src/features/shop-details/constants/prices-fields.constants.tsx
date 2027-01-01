import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { PricesNote } from '../components/prices-note'
import { checkSum } from '../validation'
import type { PricesValues } from '../types'

const SUM_MESSAGE = 'Enter a sum like 10 or 9.50, from 0 to 1,000,000.'

export const PRICES_FIELDS: FormItem<PricesValues>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'courierPrice',
    label: 'Courier price, $',
    autoComplete: 'off',
    required: true,
    check: checkSum,
    messages: { REQUIRED: 'Enter a price.', INVALID: SUM_MESSAGE },
  },
  {
    type: FIELD_TYPE.TEXT,
    name: 'freeCourierFrom',
    label: 'Free from, $',
    autoComplete: 'off',
    required: true,
    check: checkSum,
    messages: { REQUIRED: 'Enter a sum.', INVALID: SUM_MESSAGE },
  },
  {
    type: FIELD_TYPE.CONTENT,
    key: 'note',
    content: (values) => <PricesNote {...values} />,
  },
]
