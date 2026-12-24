import { Injectable } from '@nestjs/common'
import { and, desc, eq, gt, sql } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { promoCodes } from './promo-codes.tables'
import { PROMO_CODE_NOT_INSERTED_MESSAGE } from './promo-codes.constants'
import type { NewPromoCodeRow, PromoCodeRow } from './promo-codes.types'

@Injectable()
export class PromoCodesRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findPage({ limit, offset }: PageWindow): Promise<Page<PromoCodeRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(promoCodes)
        .orderBy(desc(promoCodes.createdAt), desc(promoCodes.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(promoCodes),
    ])

    return { items, total }
  }

  async findById(id: string): Promise<PromoCodeRow | undefined> {
    const [promoCode] = await this.databaseService.db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.id, id))

    return promoCode
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<PromoCodeRow | undefined> {
    const [promoCode] = await transaction
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.id, id))
      .for('no key update')

    return promoCode
  }

  async addUse(id: string, transaction: Transaction): Promise<void> {
    await transaction
      .update(promoCodes)
      .set({ uses: sql`${promoCodes.uses} + 1` })
      .where(eq(promoCodes.id, id))
  }

  async removeUse(id: string, transaction: Transaction): Promise<void> {
    await transaction
      .update(promoCodes)
      .set({ uses: sql`${promoCodes.uses} - 1` })
      .where(and(eq(promoCodes.id, id), gt(promoCodes.uses, 0)))
  }

  async findByCode(code: string): Promise<PromoCodeRow | undefined> {
    const [promoCode] = await this.databaseService.db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.code, code))

    return promoCode
  }

  async insert(row: NewPromoCodeRow): Promise<PromoCodeRow> {
    const [promoCode] = await this.databaseService.db
      .insert(promoCodes)
      .values(row)
      .returning()

    if (!promoCode) throw new Error(PROMO_CODE_NOT_INSERTED_MESSAGE)

    return promoCode
  }

  async update(
    id: string,
    changes: NewPromoCodeRow,
  ): Promise<PromoCodeRow | undefined> {
    const [promoCode] = await this.databaseService.db
      .update(promoCodes)
      .set(changes)
      .where(eq(promoCodes.id, id))
      .returning()

    return promoCode
  }
}
