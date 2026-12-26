import { FIELD_TYPE } from '@swoosh/forms'
import { ConsentLabel } from '@/shared/components'

export const CONSENT_FIELD = {
  type: FIELD_TYPE.CHECKBOX,
  name: 'consent',
  label: <ConsentLabel />,
  required: true,
} as const
