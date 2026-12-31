import { useMutation } from '@apollo/client/react'
import { SetPromoCodeActiveDocument } from '@/shared/graphql/generated'

export function useSetPromoCodeActiveMutation() {
  const [sendSwitch] = useMutation(SetPromoCodeActiveDocument)

  async function setPromoCodeActive(id: string, isActive: boolean) {
    await sendSwitch({ variables: { id, isActive } })
  }

  return { setPromoCodeActive }
}
