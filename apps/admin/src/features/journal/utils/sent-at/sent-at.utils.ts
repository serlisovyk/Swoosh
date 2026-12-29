export function toSentAt(subjectName: string): string {
  return subjectName.replace(' UTC', 'Z').replace(' ', 'T')
}
