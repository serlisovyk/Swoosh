import { SetMetadata } from '@nestjs/common'
import { IS_PUBLIC_KEY } from './access.constants'

export function Public(): MethodDecorator {
  return SetMetadata(IS_PUBLIC_KEY, true)
}
