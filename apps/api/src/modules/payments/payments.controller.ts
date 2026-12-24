import type { IncomingMessage } from 'node:http'
import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  type RawBodyRequest,
} from '@nestjs/common'
import { SkipThrottle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { PaymentEventsService } from './payment-events.service'
import { SIGNATURE_HEADER } from './payments.constants'

@Controller('payments/stripe')
export class PaymentsController {
  constructor(private readonly paymentEventsService: PaymentEventsService) {}

  @Public()
  @SkipThrottle()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async receive(
    @Req() { rawBody, headers }: RawBodyRequest<IncomingMessage>,
  ): Promise<void> {
    await this.paymentEventsService.receive(rawBody, headers[SIGNATURE_HEADER])
  }
}
