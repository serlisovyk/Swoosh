export function isTokenAccepted(answer: unknown): boolean {
  if (typeof answer !== 'object' || answer === null) return false

  return 'success' in answer && answer.success === true
}
