import { IsString } from 'class-validator'

export class TelegramJobData {
  @IsString()
  text!: string
}
