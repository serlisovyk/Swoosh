import { InputType, PickType } from '@nestjs/graphql'
import { ChangePasswordInput } from '@/modules/auth'

@InputType()
export class DeleteAccountInput extends PickType(ChangePasswordInput, [
  'currentPassword',
] as const) {}
