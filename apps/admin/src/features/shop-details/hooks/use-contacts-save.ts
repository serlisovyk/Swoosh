import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { NO_CHANGES_MESSAGE } from '@/shared/constants'
import type { ShopContactsInput } from '@/shared/graphql/generated'
import { useUpdateShopContactsMutation } from '../queries'
import { toContactsInput } from '../utils'
import { CONTACTS_SAVED_MESSAGE } from '../constants'

export function useContactsSave(contacts: ShopContactsInput) {
  const { updateShopContacts } = useUpdateShopContactsMutation()

  const [saved, setSaved] = useState(() => toContactsInput(contacts))

  async function save(values: ShopContactsInput) {
    const input = toContactsInput(values)

    const isSame = input.phone === saved.phone && input.email === saved.email

    if (isSame) {
      toast.success(NO_CHANGES_MESSAGE)

      return { savedValues: saved }
    }

    try {
      const updated = await updateShopContacts(input)

      if (!updated) return

      const savedValues = toContactsInput(updated)

      setSaved(savedValues)
      toast.success(CONTACTS_SAVED_MESSAGE)

      return { savedValues }
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { savedValues: saved, save }
}
