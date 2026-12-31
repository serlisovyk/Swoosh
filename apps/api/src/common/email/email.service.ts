import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createElement } from 'react'
import { render, toPlainText } from 'react-email'
import { Resend } from 'resend'
import { SHOP_NAME } from '@swoosh/shared'
import { getEnv, type AppEnv } from '@/common/config'
import type { Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { ContactRequestTemplate } from './templates/contact-request'
import { EmailChangeTemplate } from './templates/email-change'
import { EmailChangedTemplate } from './templates/email-changed'
import { IndividualOrderTemplate } from './templates/individual-order'
import { OrderTemplate } from './templates/order'
import { OrderPaymentTemplate } from './templates/order-payment'
import { OrderStatusTemplate } from './templates/order-status'
import { PasswordResetTemplate } from './templates/password-reset'
import { StaffInvitationTemplate } from './templates/staff-invitation'
import { WelcomeTemplate } from './templates/welcome'
import { EmailJobData } from './email.input'
import {
  CONTACT_REQUEST_SUBJECT,
  EMAIL_CHANGE_PATH,
  EMAIL_CHANGE_SUBJECT,
  EMAIL_CHANGED_SUBJECT,
  EMAIL_CONFIRMATION_PATH,
  EMAIL_JOB,
  EMAIL_RETRY,
  INDIVIDUAL_ORDER_SUBJECT,
  ORDER_PATH,
  PAYMENT_LETTER_SUBJECTS,
  PASSWORD_RESET_PATH,
  PASSWORD_RESET_SUBJECT,
  STAFF_INVITATION_PATH,
  STAFF_INVITATION_SUBJECT,
  WELCOME_SUBJECT,
} from './email.constants'
import type {
  ContactRequestDetails,
  Email,
  EmailChangeRecipient,
  EmailChangedRecipient,
  IndividualOrderDetails,
  OrderPaymentRecipient,
  OrderRecipient,
  OrderStatusRecipient,
  PasswordResetRecipient,
  StaffInvitationRecipient,
  WelcomeRecipient,
} from './email.types'

@Injectable()
export class EmailService {
  private readonly resend: Resend

  private readonly sender: string

  private readonly shopUrl: string

  private readonly panelUrl: string

  private readonly managerEmail: string

  constructor(
    configService: ConfigService<AppEnv, true>,
    private readonly jobsService: JobsService,
  ) {
    const { managerEmail, resend } = getEnv(configService, 'email')

    this.shopUrl = getEnv(configService, 'app.webUrl')
    this.panelUrl = getEnv(configService, 'app.adminUrl')
    this.managerEmail = managerEmail

    this.resend = new Resend(resend.apiKey)
    this.sender = resend.from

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

  async sendStaffInvitation(
    { to, role, token }: StaffInvitationRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(StaffInvitationTemplate, {
      invitationUrl: `${this.panelUrl}${STAFF_INVITATION_PATH}?token=${token}`,
      role,
    })

    await this.send(
      { to, subject: STAFF_INVITATION_SUBJECT, content },
      transaction,
    )
  }

  async sendEmailChange(
    { to, token }: EmailChangeRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(EmailChangeTemplate, {
      confirmationUrl: `${this.shopUrl}${EMAIL_CHANGE_PATH}?token=${token}`,
    })

    await this.send({ to, subject: EMAIL_CHANGE_SUBJECT, content }, transaction)
  }

  async sendEmailChanged(
    { to }: EmailChangedRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(EmailChangedTemplate, {
      shopUrl: this.shopUrl,
    })

    await this.send(
      { to, subject: EMAIL_CHANGED_SUBJECT, content },
      transaction,
    )
  }

  async sendContactRequest(
    details: ContactRequestDetails,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(ContactRequestTemplate, details)

    await this.send(
      {
        to: this.managerEmail,
        replyTo: details.email,
        subject: CONTACT_REQUEST_SUBJECT,
        content,
      },
      transaction,
    )
  }

  async sendIndividualOrder(
    details: IndividualOrderDetails,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(IndividualOrderTemplate, details)

    await this.send(
      {
        to: this.managerEmail,
        replyTo: details.email,
        subject: INDIVIDUAL_ORDER_SUBJECT,
        content,
      },
      transaction,
    )
  }

  async sendOrder(
    { to, token, ...details }: OrderRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(OrderTemplate, {
      ...details,
      shopUrl: this.shopUrl,
      orderUrl: `${this.shopUrl}${ORDER_PATH}?token=${token}`,
    })

    const subject = `Order #${details.number} at ${SHOP_NAME}`

    await this.send({ to, subject, content }, transaction)
  }

  async sendOrderStatus(
    { to, token, ...details }: OrderStatusRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(OrderStatusTemplate, {
      ...details,
      shopUrl: this.shopUrl,
      orderUrl: `${this.shopUrl}${ORDER_PATH}?token=${token}`,
    })

    const subject = `Order #${details.number}: ${details.status}`

    await this.send({ to, subject, content }, transaction)
  }

  async sendOrderPayment(
    { to, token, ...details }: OrderPaymentRecipient,
    transaction?: Transaction,
  ): Promise<void> {
    const content = createElement(OrderPaymentTemplate, {
      ...details,
      shopUrl: this.shopUrl,
      orderUrl: `${this.shopUrl}${ORDER_PATH}?token=${token}`,
    })

    const { number, event } = details
    const subject = `Order #${number}: ${PAYMENT_LETTER_SUBJECTS[event]}`

    await this.send({ to, subject, content }, transaction)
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
    const { to, replyTo, subject, html, text } = data

    const { error } = await this.resend.emails.send(
      { from: this.sender, to, replyTo, subject, html, text },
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
