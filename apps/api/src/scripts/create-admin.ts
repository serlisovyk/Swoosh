import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { createValidationPipe } from '@/common/validation'
import { NewUserInput, UsersService } from '@/modules/identity/users'
import { CreateAdminModule } from './create-admin.module'
import { describeError } from './describe-error.utils'

const logger = new Logger('CreateAdmin')

function toNewUserInput(source: object): Promise<NewUserInput> {
  return createValidationPipe().transform(source, {
    type: 'body',
    metatype: NewUserInput,
  })
}

async function createAdmin(): Promise<void> {
  const app = await NestFactory.createApplicationContext(CreateAdminModule, {
    logger: ['log', 'error'],
  })

  try {
    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env

    const input = await toNewUserInput({ email, password })

    const admin = await app.get(UsersService).createFirstAdmin(input)

    logger.log(admin ? 'Administrator created' : 'An administrator exists')
  } finally {
    await app.close()
  }
}

void createAdmin().catch((error: unknown) => {
  logger.error(describeError(error))

  process.exitCode = 1
})
