import { Injectable, NotFoundException } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors } from '@/common/validation'
import { PromoCodesRepository } from './promo-codes.repository'
import type { PromoCodeInput, PromoCodesInput } from './promo-codes.input'
import {
  FIELDS_BY_CONSTRAINT,
  PROMO_CODE_NOT_FOUND_MESSAGE,
} from './promo-codes.constants'
import type { PromoCode } from './promo-codes.types'

@Injectable()
export class PromoCodesService {
  constructor(private readonly promoCodesRepository: PromoCodesRepository) {}

  findPage(input: PromoCodesInput): Promise<Page<PromoCode>> {
    return this.promoCodesRepository.findPage(toPageWindow(input))
  }

  create(input: PromoCodeInput): Promise<PromoCode> {
    return this.promoCodesRepository
      .insert(input)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async update(id: string, input: PromoCodeInput): Promise<PromoCode> {
    const promoCode = await this.promoCodesRepository
      .update(id, input)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    if (!promoCode) throw new NotFoundException(PROMO_CODE_NOT_FOUND_MESSAGE)

    return promoCode
  }
}
