import { UserRole } from '@/shared/graphql/generated'

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.MANAGER]: 'Manager',
  [UserRole.USER]: 'Customer',
}
