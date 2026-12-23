import { InputType, PickType } from '@nestjs/graphql'
import { NewUserInput } from '@/modules/users'

@InputType()
export class LoginInput extends PickType(NewUserInput, [
  'email',
  'password',
] as const) {}
