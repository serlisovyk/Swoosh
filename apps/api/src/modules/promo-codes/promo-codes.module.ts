import { Module } from '@nestjs/common'
import { PromoCodesResolver } from './promo-codes.resolver'
import { PromoCodesService } from './promo-codes.service'
import { PromoCodesRepository } from './promo-codes.repository'

@Module({
  providers: [PromoCodesResolver, PromoCodesService, PromoCodesRepository],
  exports: [PromoCodesService],
})
export class PromoCodesModule {}
