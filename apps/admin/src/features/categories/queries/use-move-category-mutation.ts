import { useMutation } from '@apollo/client/react'
import {
  CategoriesDocument,
  MoveCategoryDocument,
} from '@/shared/graphql/generated'

export function useMoveCategoryMutation() {
  const [sendMove, { loading }] = useMutation(MoveCategoryDocument, {
    update: (cache, { data }) => {
      if (!data) return

      cache.writeQuery({
        query: CategoriesDocument,
        data: { categories: data.moveCategory },
      })
    },
  })

  async function moveCategory(id: string, place: number) {
    const { data } = await sendMove({ variables: { id, place } })

    return data?.moveCategory ?? []
  }

  return { moveCategory, isMoving: loading }
}
