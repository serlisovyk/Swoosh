import type { ShopContactsInput } from '@/shared/graphql/generated'

export function toContactsInput({
  phone,
  email,
}: ShopContactsInput): ShopContactsInput {
  return { phone: phone.trim(), email: email.trim() }
}
