export const JOURNAL = `query ($input: JournalInput!) {
  journal(input: $input) {
    total
    items {
      id createdAt section action subjectId subjectName
      author { id name role }
      changes { field detail before after }
    }
  }
}`

export const JOURNAL_AUTHORS = '{ journalAuthors { id name role } }'
