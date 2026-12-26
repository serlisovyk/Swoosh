import {
  checkName,
  checkPhone,
  keepFailed,
  type FormValues,
} from '@/shared/forms'

export function checkProfileForm({ name, phone }: FormValues) {
  return keepFailed({
    name: checkName(name),
    phone: checkPhone(phone),
  })
}
