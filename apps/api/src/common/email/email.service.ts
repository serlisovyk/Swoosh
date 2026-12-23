import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createElement } from 'react'
import { render, toPlainText } from 'react-email'
import { Resend } from 'resend'
import { getEnv, type AppEnv } from '@/common/config'
import type { Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { EmailJobData } from './email.input'
import { saveEmailToFile } from './email.utils'
import {
  EMAIL_CONFIRMATION_PATH,
  EMAIL_JOB,
  EMAIL_RETRY,
  PASSWORD_RESET_PATH,
  PASSWORD_RESET_SUBJECT,
  WELCOME_SUBJECT,
} from './email.constants'
import type {
  Email,
  PasswordResetRecipient,
  ResendSender,
  WelcomeRecipient,
} from './email.types'
import { PasswordResetTemplate } from './templates/password-reset'
import { WelcomeTemplate } from './templates/welcome'

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name)

  private readonly sender: ResendSender | undefined

  private readonly shopUrl: string

  constructor(
    configService: ConfigService<AppEnv, true>,
    private readonly jobsService: JobsService,
  ) {
    const { resend } = getEnv(configService, 'email')

    this.shopUrl = getEnv(configService, 'app.webUrl')

    this.sender = resend && {
      client: new Resend(resend.apiKey),
      from: resend.from,
    }

    jobsService.register({
      name: EMAIL_JOB,
      data: EmailJobData,
      handle: (data, jobId) => this.deliver(data, jobId),
      retry: EMAIL_RETRY,
    })
  }

  async sendWelcome(
    { to, name, token }: WelcomeRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(WelcomeTemplate, {
      name,
      shopUrl: this.shopUrl,
      confirmationUrl: `${this.shopUrl}${EMAIL_CONFIRMATION_PATH}?token=${token}`,
    })

    await this.send({ to, subject: WELCOME_SUBJECT, content }, transaction)
  }

  async sendPasswordReset(
    { to, token }: PasswordResetRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(PasswordResetTemplate, {
      resetUrl: `${this.shopUrl}${PASSWORD_RESET_PATH}?token=${token}`,
    })

    await this.send(
      { to, subject: PASSWORD_RESET_SUBJECT, content },
      transaction,
    )
  }

  private async send(
    { to, replyTo, subject, content }: Email,
    transaction?: Transaction,
  ): Promise<void> {
    const html = await render(content)

    const data: EmailJobData = {
      to,
      replyTo,
      subject,
      html,
      text: toPlainText(html),
    }

    await this.jobsService.add(EMAIL_JOB, data, transaction)
  }

  private async deliver(data: EmailJobData, jobId: string): Promise<void> {
    if (!this.sender) {
      const path = await saveEmailToFile(data, jobId)

      this.logger.log(`Email written to ${path}`)

      return
    }

    const { client, from } = this.sender
    const { to, replyTo, subject, html, text } = data

    const { error } = await client.emails.send(
      { from, to, replyTo, subject, html, text },
      { idempotencyKey: jobId },
    )

    if (error) {
      const status = error.statusCode ?? 'none'

      throw new Error(
        `Resend did not accept the letter: ${error.name}, status ${status}`,
      )
    }
  }
}
