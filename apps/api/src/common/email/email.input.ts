import { IsOptional, IsString } from 'class-validator'

export class EmailJobData {
  @IsString()
  to!: string

  @IsOptional()
  @IsString()
  replyTo?: string

  @IsString()
  subject!: string

  @IsString()
  html!: string

  @IsString()
  text!: string
}
