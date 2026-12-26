import { useQuery } from '@apollo/client/react'
import { MyReviewDocument } from '@/shared/graphql/generated'

export function useMyReviewQuery(productId: string) {
  const { data, loading, refetch } = useQuery(MyReviewDocument, {
    variables: { productId },
    ssr: false,
    fetchPolicy: 'cache-and-network',
  })

  const myReview = data?.myReview
  const isLoading = !myReview && loading

  return { myReview, isLoading, refetch }
}
