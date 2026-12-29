export interface JournalReply {
  data: {
    journal: {
      total: number
      items: {
        id: string
        action: string
        subjectId: string
        subjectName: string
        author: { id: string; name: string; role: string } | null
        changes: object[]
      }[]
    }
  }
}
