import type { ReactNode } from 'react'
import type { ApiFailure } from '@/shared/apollo'
import type {
  MyReviewQuery,
  OwnReviewCardFragment,
  ProductQuery,
  ReviewCardFragment,
  ReviewSort,
  ReviewsQuery,
} from '@/shared/graphql/generated'

export type ProductRating = ProductQuery['product']['rating']

export type ReviewsPage = ReviewsQuery['reviews']

export type ReviewRefusal = Pick<ApiFailure, 'message' | 'fields'>

export type PhotoSizes = OwnReviewCardFragment['photos'][number]['sizes']

export interface ReviewsRequest {
  page: number
  sort: ReviewSort
}

export interface ReviewSortOption {
  value: ReviewSort
  label: string
}

export interface ReviewPhotoDraft {
  key: string
  name: string
  sizes: PhotoSizes
  file?: File
  fileId?: string
  failure?: string | undefined
}

export interface UnsentPhotoDraft extends ReviewPhotoDraft {
  file: File
}

export interface PhotoUpload {
  fileId?: string
  failure?: string
}

export interface PhotoPickerProps {
  photos: ReviewPhotoDraft[]
  refusals: string[]
  onAdd: (files: File[]) => void
  onRemove: (key: string) => void
}

export interface PhotoThumbnailProps {
  photo: ReviewPhotoDraft
  onRemove: (key: string) => void
}

export interface FilePictureProps {
  file: File
  alt: string
}

export interface StoredPictureProps {
  sizes: PhotoSizes
  alt: string
}

export interface ProductIdProps {
  productId: string
}

export interface ProductReviewsProps extends ProductIdProps {
  rating: ProductRating
}

export interface OwnReviewProps extends ProductIdProps {
  review: OwnReviewCardFragment
  onEdit: () => void
}

export interface ReviewChoiceProps extends ProductIdProps {
  myReview: MyReviewQuery['myReview']
  onWrite: () => void
}

export interface ReviewWindowProps extends ProductIdProps {
  review: OwnReviewCardFragment | undefined
  isOpen: boolean
  onClose: () => void
  onTaken: () => Promise<void>
}

export interface ReviewValues {
  rating: string
  text: string
}

export interface ReviewFormProps {
  review: OwnReviewCardFragment | undefined
  photoPicker: ReactNode
  onSubmit: (values: ReviewValues) => Promise<ReviewRefusal | undefined>
}

export interface SendingCoverProps {
  message: string
}

export interface OwnReviewPhotoProps {
  photo: OwnReviewCardFragment['photos'][number]
  number: number
}

export interface QuestionDialogProps {
  title: string
  confirmLabel: string
  cancelLabel: string
  isOpen: boolean
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export interface ReviewSummaryProps {
  rating: ProductRating
}

export interface BreakdownRowProps {
  stars: number
  count: number
  total: number
}

export interface ReviewListProps extends ProductIdProps {
  firstPage: ReviewsPage
}

export interface ReviewCardProps {
  review: ReviewCardFragment
}

export interface ReviewPhotoProps {
  photo: Pick<ReviewCardFragment['photos'][number], 'sizes'>
  alt: string
}
