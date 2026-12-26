import { useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import {
  UpdateProfileDocument,
  type ProfileInput,
} from '@/shared/graphql/generated'

export function useUpdateProfileMutation() {
  const [sendProfile] = useMutation(UpdateProfileDocument)

  async function updateProfile(input: ProfileInput) {
    try {
      await sendProfile({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }

    toast.success('Your profile is saved.')
  }

  return { updateProfile }
}
