import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors, ValidationException } from '@/common/validation'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { PromoCodesRepository } from './promo-codes.repository'
import type { PromoCodeInput, PromoCodesInput } from './promo-codes.input'
import type {
  AppliedPromoCode,
  GuestPromoCode,
  PromoCode,
} from './promo-codes.models'
import { toChangeEntry, toCreationEntry } from './promo-codes-journal.utils'
import { toAppliedPromoCode } from './promo-codes.utils'
import {
  FIELDS_BY_CONSTRAINT,
  PROMO_CODE_NOT_FOUND_MESSAGE,
} from './promo-codes.constants'
import type { PromoCodeChanges } from './promo-codes.types'

@Injectable()
export class PromoCodesService {
  constructor(
    private readonly promoCodesRepository: PromoCodesRepository,
    private readonly journalService: JournalService,
    private readonly databaseService: DatabaseService,
  ) {}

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

  findPageForGuest(input: PromoCodesInput): Promise<Page<GuestPromoCode>> {
    return this.promoCodesRepository.findPage(toPageWindow(input))
  }

  create(input: PromoCodeInput, author: User | null): Promise<PromoCode> {
    return this.databaseService.db
      .transaction(async (transaction) => {
        const promoCode = await this.promoCodesRepository.insert(
          input,
          transaction,
        )
        const entry = toCreationEntry(promoCode)

        await this.journalService.add(entry, author, transaction)

        return promoCode
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  update(id: string, input: PromoCodeInput, author: User): Promise<PromoCode> {
    return this.change(id, input, author).catch(
      rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT),
    )
  }

  setActive(id: string, isActive: boolean, author: User): Promise<PromoCode> {
    return this.change(id, { isActive }, author)
  }

  private change(
    id: string,
    changes: PromoCodeChanges,
    author: User,
  ): Promise<PromoCode> {
    return this.databaseService.db.transaction(async (transaction) => {
      const before = await this.promoCodesRepository.lockById(id, transaction)

      const after = await this.promoCodesRepository.update(
        id,
        changes,
        transaction,
      )

      if (!before || !after) {
        throw new NotFoundException(PROMO_CODE_NOT_FOUND_MESSAGE)
      }

      const entry = toChangeEntry(before, after)

      if (entry) await this.journalService.add(entry, author, transaction)

      return after
    })
  }
}
