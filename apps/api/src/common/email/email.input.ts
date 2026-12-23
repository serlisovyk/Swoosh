import { IsString } from 'class-validator'

export class EmailJobData {
  @IsString()
  to!: string

  @IsString()
  subject!: string

  @IsString()
  html!: string

  @IsString()
  text!: string
}
