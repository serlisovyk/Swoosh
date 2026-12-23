import { Field, InputType, PickType } from '@nestjs/graphql'
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator'
import { NewUserInput } from '@/modules/users'
import { TOKEN_MAX_LENGTH } from './auth.constants'

@InputType()
export class LoginInput extends PickType(NewUserInput, [
  'email',
  'password',
] as const) {}

@InputType()
export class RequestPasswordResetInput extends PickType(NewUserInput, [
  'email',
] as const) {}

@InputType()
export class ResetPasswordInput extends PickType(NewUserInput, [
  'password',
] as const) {
  @Field()
  @IsNotEmpty()
  @MaxLength(TOKEN_MAX_LENGTH)
  token!: string
}

export class PasswordResetJobData {
  @IsEmail()
  email!: string
}
