import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { CART_ITEMS_MAX, FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { ValidationException } from '@/common/validation'
import {
  ProductsService,
  SIZE_NOT_FOUND_MESSAGE,
  type SizeWithProduct,
} from '@/modules/catalog/products'
import {
  PromoCodesService,
  type ApplyPromoCodeInput,
} from '@/modules/sales/promo-codes'
import { createToken, hashToken, seconds } from '@/shared/utils'
import { CartRepository } from './cart.repository'
import type { CartItemInput, CartItemQuantityInput } from './cart.input'
import type { Cart } from './cart.models'
import {
  joinItems,
  toCart,
  toCartOwner,
  toFullPriceSum,
  toMaxQuantity,
  withPromoCode,
} from './cart.utils'
import {
  ABANDONED_CARTS_CRON,
  ABANDONED_CARTS_JOB,
  CART_FULL_MESSAGE,
  CART_ITEM_NOT_FOUND_MESSAGE,
  CART_LIFETIME_SECONDS,
} from './cart.constants'
import type { CartAnswer, OpenedCart, TakenCart, Visitor } from './cart.types'

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsService: ProductsService,
    private readonly promoCodesService: PromoCodesService,
    private readonly databaseService: DatabaseService,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: ABANDONED_CARTS_JOB,
      cron: ABANDONED_CARTS_CRON,
      handle: () => this.removeAbandoned(),
    })
  }

  async joinGuestCart({ userId, token }: Visitor): Promise<void> {
    if (!userId || !token) return

    const guest = { tokenHash: hashToken(token) }

    const ownBefore = await this.cartRepository.findItems({ userId })
    const guestBefore = await this.cartRepository.findItems(guest)

    const seenSizeIds = [...ownBefore, ...guestBefore].map(
      ({ sizeId }) => sizeId,
    )

    const sizes = await this.productsService.findSizes(seenSizeIds)

    await this.databaseService.db.transaction(async (transaction) => {
      const own = { userId }

      const cartId = await this.cartRepository.insertOrProlong(own, transaction)

      const guestId = await this.cartRepository.lockAndProlong(
        guest,
        transaction,
      )

      if (!guestId) return

      const guestItems = await this.cartRepository.findItems(guest, transaction)
      const ownItems = await this.cartRepository.findItems(own, transaction)

      const joined = joinItems(cartId, ownItems, guestItems, sizes)

      if (joined.length > 0) {
        await this.cartRepository.saveItems(joined, transaction)
      }

      const guestPromoCodeId = await this.cartRepository.findPromoCodeId(
        guest,
        transaction,
      )

      if (guestPromoCodeId) {
        await this.cartRepository.setPromoCode(
          cartId,
          guestPromoCodeId,
          transaction,
        )
      }

      await this.cartRepository.delete(guest, transaction)
    })
  }

  async lockForOrder(
    visitor: Visitor,
    transaction: Transaction,
  ): Promise<boolean> {
    const owner = toCartOwner(visitor)

    if (!owner) return false

    const cartId = await this.cartRepository.lockAndProlong(owner, transaction)

    return Boolean(cartId)
  }

  async lockOfUser(userId: string, transaction: Transaction): Promise<void> {
    await this.cartRepository.lockAndProlong({ userId }, transaction)
  }

  async takeForOrder(
    visitor: Visitor,
    transaction: Transaction,
  ): Promise<TakenCart> {
    const owner = toCartOwner(visitor)

    const rows = owner
      ? await this.cartRepository.findItems(owner, transaction)
      : []

    const { sizes, productIdBySizeId } = await this.productsService.lockSizes(
      rows.map(({ sizeId }) => sizeId),
      transaction,
    )

    const cart = toCart(rows, sizes)

    if (!owner) return { cart, promoCodeId: null, productIdBySizeId }

    const promoCodeId = await this.cartRepository.findPromoCodeId(
      owner,
      transaction,
    )

    const promoCode = promoCodeId
      ? await this.promoCodesService.spend(
          promoCodeId,
          toFullPriceSum(cart.items),
          transaction,
        )
      : undefined

    await this.cartRepository.delete(owner, transaction)

    return {
      cart: withPromoCode(cart, promoCode),
      promoCodeId: promoCodeId ?? null,
      productIdBySizeId,
    }
  }

  async find(visitor: Visitor): Promise<CartAnswer> {
    await this.joinGuestCart(visitor)

    return this.readAnswer(visitor)
  }

  async add(
    visitor: Visitor,
    { sizeId, quantity }: CartItemQuantityInput,
  ): Promise<CartAnswer> {
    await this.joinGuestCart(visitor)

    const size = await this.findSizeOnSale(sizeId)

    const token = await this.databaseService.db.transaction(
      async (transaction) => {
        const opened = await this.openCart(visitor, transaction)

        const items = await this.cartRepository.findItems(
          opened.owner,
          transaction,
        )

        const saved = items.find((item) => item.sizeId === sizeId)
        const isFull = !saved && items.length >= CART_ITEMS_MAX

        if (isFull) throw new ConflictException(CART_FULL_MESSAGE)

        const total = (saved?.quantity ?? 0) + quantity

        this.checkQuantity(total, size)

        await this.cartRepository.saveItems(
          [{ cartId: opened.cartId, sizeId, quantity: total }],
          transaction,
        )

        return opened.token
      },
    )

    return this.toChangedAnswer(visitor, token)
  }

  async change(
    visitor: Visitor,
    { sizeId, quantity }: CartItemQuantityInput,
  ): Promise<CartAnswer> {
    await this.joinGuestCart(visitor)

    const size = await this.findSizeOnSale(sizeId)

    const owner = toCartOwner(visitor)

    if (!owner) throw new NotFoundException(CART_ITEM_NOT_FOUND_MESSAGE)

    await this.databaseService.db.transaction(async (transaction) => {
      const cartId = await this.cartRepository.lockAndProlong(
        owner,
        transaction,
      )

      const items = await this.cartRepository.findItems(owner, transaction)

      const isSaved = items.some((item) => item.sizeId === sizeId)

      if (!cartId || !isSaved) {
        throw new NotFoundException(CART_ITEM_NOT_FOUND_MESSAGE)
      }

      this.checkQuantity(quantity, size)

      await this.cartRepository.saveItems(
        [{ cartId, sizeId, quantity }],
        transaction,
      )
    })

    return this.toChangedAnswer(visitor, visitor.token)
  }

  remove(visitor: Visitor, { sizeId }: CartItemInput): Promise<CartAnswer> {
    return this.removeItems(visitor, sizeId)
  }

  clear(visitor: Visitor): Promise<CartAnswer> {
    return this.removeItems(visitor)
  }

  async applyPromoCode(
    visitor: Visitor,
    { code }: ApplyPromoCodeInput,
  ): Promise<CartAnswer> {
    await this.joinGuestCart(visitor)

    const { items } = await this.loadCart(visitor)

    const promoCodeId = await this.promoCodesService.findFittingId(
      code,
      toFullPriceSum(items),
    )

    return this.savePromoCode(visitor, promoCodeId)
  }

  async removePromoCode(visitor: Visitor): Promise<CartAnswer> {
    await this.joinGuestCart(visitor)

    return this.savePromoCode(visitor, null)
  }

  private removeAbandoned(): Promise<void> {
    const updatedBefore = new Date(Date.now() - seconds(CART_LIFETIME_SECONDS))

    return this.cartRepository.deleteAbandoned(updatedBefore)
  }

  private async removeItems(
    visitor: Visitor,
    sizeId?: string,
  ): Promise<CartAnswer> {
    await this.joinGuestCart(visitor)

    const owner = toCartOwner(visitor)

    if (!owner) return this.readAnswer(visitor)

    const isFound = await this.databaseService.db.transaction(
      async (transaction) => {
        const cartId = await this.cartRepository.lockAndProlong(
          owner,
          transaction,
        )

        if (!cartId) return false

        await this.cartRepository.deleteItems(cartId, transaction, sizeId)

        return true
      },
    )

    if (!isFound) return this.readAnswer(visitor)

    return this.toChangedAnswer(visitor, visitor.token)
  }

  private async savePromoCode(
    visitor: Visitor,
    promoCodeId: string | null,
  ): Promise<CartAnswer> {
    const owner = toCartOwner(visitor)

    if (!owner) return this.readAnswer(visitor)

    const isSaved = await this.cartRepository.setPromoCodeAndProlong(
      owner,
      promoCodeId,
    )

    if (!isSaved) return this.readAnswer(visitor)

    return this.toChangedAnswer(visitor, visitor.token)
  }

  private async openCart(
    { userId, token }: Visitor,
    transaction: Transaction,
  ): Promise<OpenedCart> {
    if (userId) {
      const owner = { userId }

      const cartId = await this.cartRepository.insertOrProlong(
        owner,
        transaction,
      )

      return { cartId, owner }
    }

    if (token) {
      const owner = { tokenHash: hashToken(token) }

      const cartId = await this.cartRepository.lockAndProlong(
        owner,
        transaction,
      )

      if (cartId) return { cartId, owner, token }
    }

    const newToken = createToken()

    const owner = { tokenHash: hashToken(newToken) }

    const cartId = await this.cartRepository.insertOrProlong(owner, transaction)

    return { cartId, owner, token: newToken }
  }

  private async readAnswer(visitor: Visitor): Promise<CartAnswer> {
    const cart = await this.loadCart(visitor)

    return { cart }
  }

  private async toChangedAnswer(
    { userId }: Visitor,
    token: string | undefined,
  ): Promise<CartAnswer> {
    const cart = await this.loadCart({ userId, token })

    if (userId) return { cart }

    return { cart, token }
  }

  private async loadCart(visitor: Visitor): Promise<Cart> {
    const owner = toCartOwner(visitor)

    const rows = owner ? await this.cartRepository.findItems(owner) : []

    const sizeIds = rows.map(({ sizeId }) => sizeId)

    const sizes = await this.productsService.findSizes(sizeIds)

    const cart = toCart(rows, sizes)

    const promoCodeId = owner
      ? await this.cartRepository.findPromoCodeId(owner)
      : undefined

    if (!promoCodeId) return cart

    const promoCode = await this.promoCodesService.findApplied(
      promoCodeId,
      toFullPriceSum(cart.items),
    )

    return withPromoCode(cart, promoCode)
  }

  private async findSizeOnSale(sizeId: string): Promise<SizeWithProduct> {
    const [size] = await this.productsService.findSizes([sizeId])

    if (!size || size.isWithdrawn) {
      throw new NotFoundException(SIZE_NOT_FOUND_MESSAGE)
    }

    return size
  }

  private checkQuantity(quantity: number, size: SizeWithProduct): void {
    if (quantity > toMaxQuantity(size)) {
      throw new ValidationException({ quantity: FIELD_ERROR_CODE.INVALID })
    }
  }
}
