export interface NewToken {
  email: string
  purpose: string
  token: string
  lifetime: string
  newEmail?: string
}

export interface StoredToken {
  purpose: string
  tokenHash: string
  newEmail: string | null
  secondsLeft: number
}
