import Link from 'next/link'
import { Checkbox } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { ConsentCheckboxProps } from '../../types'

export function ConsentCheckbox({ isChecked, error }: ConsentCheckboxProps) {
  return (
    <Checkbox
      label={
        <>
          I agree to the processing of my personal data as the{' '}
          <Link href={ROUTES.PRIVACY}>privacy policy</Link> describes
        </>
      }
      name="consent"
      required
      defaultChecked={isChecked}
      error={error}
    />
  )
}
