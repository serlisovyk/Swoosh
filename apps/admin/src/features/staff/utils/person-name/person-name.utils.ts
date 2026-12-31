import type { Person } from '../../types'

export function toPersonName({ name, email }: Person): string {
  return name ?? email
}
