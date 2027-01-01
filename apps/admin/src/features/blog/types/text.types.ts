export type CreateTextEdit = (selection: TextSelection) => TextEdit

export interface TextPhoto {
  fileId: string
  alt: string
}

export interface TextSelection {
  text: string
  start: number
  end: number
}

export interface TextEdit {
  start: number
  end: number
  insert: string
  selectionStart: number
  selectionEnd: number
}
