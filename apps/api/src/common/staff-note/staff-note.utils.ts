export function isNoteChanged(
  before: string | null,
  note: string | null | undefined,
): boolean {
  return note !== undefined && note !== before
}
