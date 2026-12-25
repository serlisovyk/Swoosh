export interface PhotoSize {
  url: string
  width: number
  height: number
}

export interface PhotoAnswer {
  fileId: string
  state: string
  sizes: PhotoSize[]
}

export interface DescribedPhotoAnswer extends PhotoAnswer {
  alt: string
}
