import { NAME_WORD_GAP } from '../../constants'

export function splitFullName(fullName: string) {
  const [firstName = '', ...otherWords] = fullName.trim().split(NAME_WORD_GAP)

  return { firstName, lastName: otherWords.join(' ') }
}
