export interface StoredJob {
  retryCount: number
}

export interface QueuedLetter {
  to: string
  subject: string
  text: string
}
