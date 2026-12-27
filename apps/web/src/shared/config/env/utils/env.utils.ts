import { readVariable } from '@swoosh/shared'
import { HEADER_VALUE_PATTERN } from '../constants'

export function readHeaderValue(
  name: string,
  value: string | undefined,
): string {
  const text = readVariable(name, value)

  if (!HEADER_VALUE_PATTERN.test(text)) {
    throw new Error(
      `Environment variable ${name} has a character that a header cannot carry`,
    )
  }

  return text
}
