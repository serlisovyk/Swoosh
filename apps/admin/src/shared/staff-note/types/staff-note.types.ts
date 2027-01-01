export interface NoteChange {
  note: string | null
  version: number
}

export interface NoteDraft {
  text: string
  version: number
}

export interface NoteAnswer {
  version: number
  isSaved: boolean
}

export interface NoteSender {
  onSend: (change: NoteChange) => Promise<number | undefined>
  onReadVersion: () => Promise<number | undefined>
  readFailure?: (error: unknown) => string | undefined
}

export interface StaffNoteProps extends NoteSender {
  note: string | null
  noteVersion: number
  hint: string
}

export type NoteDraftParts = Omit<StaffNoteProps, 'hint'>
