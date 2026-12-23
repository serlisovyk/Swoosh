import { Injectable } from '@nestjs/common'
import { and, asc, eq, isNull, lte, sql } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { cartItems, carts } from './cart.tables'
import { toOwnerCondition } from './cart.utils'
import { CART_NOT_INSERTED_MESSAGE } from './cart.constants'
import type { CartItemRow, CartOwner, NewCartItemRow } from './cart.types'

@Injectable()
export class CartRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findItems(
    owner: CartOwner,
    transaction?: Transaction,
  ): Promise<CartItemRow[]> {
    const executor = transaction ?? this.databaseService.db

    const rows = await executor
      .select({ item: cartItems })
      .from(cartItems)
      .innerJoin(carts, eq(carts.id, cartItems.cartId))
      .where(toOwnerCondition(owner))
      .orderBy(asc(cartItems.createdAt), asc(cartItems.sizeId))

    return rows.map(({ item }) => item)
  }

  async lockAndProlong(
    owner: CartOwner,
    transaction: Transaction,
  ): Promise<string | undefined> {
    const [cart] = await transaction
      .update(carts)
      .set({ updatedAt: new Date() })
      .where(toOwnerCondition(owner))
      .returning({ id: carts.id })

    return cart?.id
  }

  async findPromoCodeId(
    owner: CartOwner,
    transaction?: Transaction,
  ): Promise<string | undefined> {
    const executor = transaction ?? this.databaseService.db

    const [cart] = await executor
      .select({ promoCodeId: carts.promoCodeId })
      .from(carts)
      .where(toOwnerCondition(owner))

    return cart?.promoCodeId ?? undefined
  }

  async setPromoCodeAndProlong(
    owner: CartOwner,
    promoCodeId: string | null,
  ): Promise<boolean> {
    const updated = await this.databaseService.db
      .update(carts)
      .set({ promoCodeId, updatedAt: new Date() })
      .where(toOwnerCondition(owner))
      .returning({ id: carts.id })

    return updated.length > 0
  }

  async setPromoCode(
    cartId: string,
    promoCodeId: string,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(carts)
      .set({ promoCodeId })
      .where(eq(carts.id, cartId))
  }

  async insertOrProlong(
    owner: CartOwner,
    transaction: Transaction,
  ): Promise<string> {
    const [cart] = await transaction
      .insert(carts)
      .values(owner)
      .onConflictDoUpdate({
        target: carts.userId,
        set: { updatedAt: new Date() },
      })
      .returning({ id: carts.id })

    if (!cart) throw new Error(CART_NOT_INSERTED_MESSAGE)

    return cart.id
  }

  async saveItems(
    rows: NewCartItemRow[],
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .insert(cartItems)
      .values(rows)
      .onConflictDoUpdate({
        target: [cartItems.cartId, cartItems.sizeId],
        set: { quantity: sql`excluded.quantity` },
      })
  }

  async deleteItems(
    cartId: string,
    transaction: Transaction,
    sizeId?: string,
  ): Promise<void> {
    const isOfSize = sizeId ? eq(cartItems.sizeId, sizeId) : undefined

    await transaction
      .delete(cartItems)
      .where(and(eq(cartItems.cartId, cartId), isOfSize))
  }

  async delete(owner: CartOwner, transaction: Transaction): Promise<void> {
    await transaction.delete(carts).where(toOwnerCondition(owner))
  }

  async deleteAbandoned(updatedBefore: Date): Promise<void> {
    const isOld = lte(carts.updatedAt, updatedBefore)

    await this.databaseService.db
      .delete(carts)
      .where(and(isNull(carts.userId), isOld))
  }
}
