import { useMutation } from '@apollo/client/react'
import {
  ChangeUserRoleDocument,
  type ChangeUserRoleInput,
} from '@/shared/graphql/generated'

export function useChangeUserRoleMutation() {
  const [sendRole, { loading }] = useMutation(ChangeUserRoleDocument, {
    fetchPolicy: 'no-cache',
  })

  async function changeUserRole(input: ChangeUserRoleInput) {
    await sendRole({ variables: { input } })
  }

  return { changeUserRole, isChangingRole: loading }
}
