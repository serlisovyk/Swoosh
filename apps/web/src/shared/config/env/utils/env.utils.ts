import { HEADER_VALUE_PATTERN, WEB_PROTOCOL } from '../constants'

export function readVariable(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Environment variable ${name} is not set`)

  return value
}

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

export function readOrigin(name: string, value: string | undefined): string {
  const text = readVariable(name, value)

  const address = URL.canParse(text) ? new URL(text) : undefined

  const webProtocols: string[] = Object.values(WEB_PROTOCOL)

  if (!address || !webProtocols.includes(address.protocol)) {
    throw new Error(
      `Environment variable ${name} is not an http or https address`,
    )
  }

  return address.origin
}
