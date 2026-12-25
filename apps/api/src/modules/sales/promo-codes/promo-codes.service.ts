import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import type { Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors, ValidationException } from '@/common/validation'
import { PromoCodesRepository } from './promo-codes.repository'
import type { PromoCodeInput, PromoCodesInput } from './promo-codes.input'
import type { AppliedPromoCode, PromoCode } from './promo-codes.models'
import { toAppliedPromoCode } from './promo-codes.utils'
import {
  FIELDS_BY_CONSTRAINT,
  PROMO_CODE_NOT_FOUND_MESSAGE,
} from './promo-codes.constants'

@Injectable()
export class PromoCodesService {
  constructor(private readonly promoCodesRepository: PromoCodesRepository) {}

  async findApplied(
    id: string,
    fullPriceSum: number,
  ): Promise<AppliedPromoCode | undefined> {
    const promoCode = await this.promoCodesRepository.findById(id)

    if (!promoCode) return

    return toAppliedPromoCode(promoCode, fullPriceSum, new Date())
  }

  async spend(
    id: string,
    fullPriceSum: number,
    transaction: Transaction,
  ): Promise<AppliedPromoCode | undefined> {
    const promoCode = await this.promoCodesRepository.lockById(id, transaction)

    if (!promoCode) return

    const applied = toAppliedPromoCode(promoCode, fullPriceSum, new Date())

    if (!applied.problem) {
      await this.promoCodesRepository.addUse(id, transaction)
    }

    return applied
  }

  async takeUseBack(id: string, transaction: Transaction): Promise<void> {
    await this.promoCodesRepository.removeUse(id, transaction)
  }

  async findFittingId(code: string, fullPriceSum: number): Promise<string> {
    const promoCode = await this.promoCodesRepository.findByCode(code)

    if (!promoCode) {
      throw new ValidationException({ code: FIELD_ERROR_CODE.INVALID })
    }

    const { problem } = toAppliedPromoCode(promoCode, fullPriceSum, new Date())

    if (problem) throw new ValidationException({ code: problem })

    return promoCode.id
  }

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
