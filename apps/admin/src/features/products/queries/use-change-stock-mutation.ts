import { useMutation } from '@apollo/client/react'
import { ChangeStockDocument } from '@/shared/graphql/generated'
import type { StockChange } from '../types'

export function useChangeStockMutation() {
  const [sendChanges] = useMutation(ChangeStockDocument)

  async function changeStock(changes: StockChange[]) {
    await sendChanges({ variables: { input: { changes } } })
  }

  return { changeStock }
}
