import { useMutation } from '@apollo/client/react'
import {
  UpdatePageTitleDocument,
  type PageTitleInput,
} from '@/shared/graphql/generated'

export function useUpdatePageTitleMutation() {
  const [sendChange] = useMutation(UpdatePageTitleDocument)

  async function updatePageTitle(input: PageTitleInput) {
    const { data } = await sendChange({ variables: { input } })

    return data?.updatePageTitle
  }

  return { updatePageTitle }
}
