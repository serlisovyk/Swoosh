import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { NO_CHANGES_MESSAGE } from '@/shared/constants'
import { useUpdatePageTitleMutation } from '../queries'
import { toPageTexts } from '../utils'
import { PAGE_SAVED_MESSAGE } from '../constants'
import type { PageTexts, ShownPageTitle } from '../types'

export function usePageTitleSave(pageTitle: ShownPageTitle) {
  const { updatePageTitle } = useUpdatePageTitleMutation()

  const [saved, setSaved] = useState(() => toPageTexts(pageTitle))

  async function save(values: PageTexts) {
    const texts = toPageTexts(values)

    const isSame =
      texts.title === saved.title && texts.description === saved.description

    if (isSame) {
      toast.success(NO_CHANGES_MESSAGE)

      return { savedValues: saved }
    }

    try {
      const updated = await updatePageTitle({ page: pageTitle.page, ...texts })

      if (!updated) return

      const savedValues = toPageTexts(updated)

      setSaved(savedValues)
      toast.success(PAGE_SAVED_MESSAGE)

      return { savedValues }
    } catch (error) {
      return toApiFailure(error)
    }
  }

  return { savedValues: saved, save }
}
