import { Field, InputType, IntersectionType, PickType } from '@nestjs/graphql'
import { IsEmail, IsNotEmpty, IsUUID, MaxLength } from 'class-validator'
import { PASSWORD_MAX_LENGTH } from '@swoosh/shared'
import { NewUserInput } from '@/modules/identity/users'
import { TOKEN_MAX_LENGTH } from './auth.constants'

@InputType()
export class LoginInput extends PickType(NewUserInput, [
  'email',
  'password',
] as const) {}

@InputType()
export class ChangePasswordInput extends PickType(NewUserInput, [
  'password',
] as const) {
  @Field({ description: 'The password the account has now' })
  @IsNotEmpty()
  @MaxLength(PASSWORD_MAX_LENGTH)
  currentPassword!: string
}

@InputType()
export class RequestEmailChangeInput extends IntersectionType(
  PickType(NewUserInput, ['email'] as const),
  PickType(ChangePasswordInput, ['currentPassword'] as const),
) {}

@InputType()
export class RequestPasswordResetInput extends PickType(NewUserInput, [
  'email',
] as const) {}

@InputType()
export class ResetPasswordInput extends PickType(NewUserInput, [
  'password',
] as const) {
  @Field({ description: 'The secret token from the link in the letter' })
  @IsNotEmpty()
  @MaxLength(TOKEN_MAX_LENGTH)
  token!: string
}

@InputType()
export class ConfirmEmailInput extends PickType(ResetPasswordInput, [
  'token',
] as const) {}

@InputType()
export class ConfirmEmailChangeInput extends PickType(ResetPasswordInput, [
  'token',
] as const) {}

export class PasswordResetJobData {
  @IsEmail()
  email!: string
}

export class EmailConfirmationJobData {
  @IsUUID()
  userId!: string
}
