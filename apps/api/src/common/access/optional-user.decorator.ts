import { SetMetadata } from '@nestjs/common'
import { IS_USER_OPTIONAL_KEY } from './access.constants'

export function OptionalUser(): MethodDecorator {
  return SetMetadata(IS_USER_OPTIONAL_KEY, true)
}
