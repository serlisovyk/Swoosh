import { ConfigService } from '@nestjs/config'
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { getEnv, type AppEnv } from '@/common/config'
import { FIVE_PER_MINUTE_LIMIT } from '@/common/throttler'
import { User } from '@/modules/identity/users'
import { ApplyPromoCodeInput } from '@/modules/sales/promo-codes'
import type { GraphqlContext } from '@/shared/types'
import { CartViewService } from './cart-view.service'
import { CartService } from './cart.service'
import { CartItemInput, CartItemQuantityInput } from './cart.input'
import { Cart } from './cart.models'
import { toVisitor, writeCartCookie } from './cart.utils'
import type { CartAnswer, Visitor } from './cart.types'

@Resolver()
export class CartResolver {
  private readonly isCookieSecure: boolean

  constructor(
    private readonly cartService: CartService,
    private readonly cartViewService: CartViewService,
    configService: ConfigService<AppEnv, true>,
  ) {
    this.isCookieSecure = getEnv(configService, 'app.isProduction')
  }

  @Public()
  @OptionalUser()
  @Query(() => Cart)
  cart(
    @CurrentUser() user: User | undefined,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartViewService.find(visitor),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart)
  addToCart(
    @CurrentUser() user: User | undefined,
    @Args('input') input: CartItemQuantityInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.add(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart)
  changeCartItem(
    @CurrentUser() user: User | undefined,
    @Args('input') input: CartItemQuantityInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.change(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart)
  removeCartItem(
    @CurrentUser() user: User | undefined,
    @Args('input') input: CartItemInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.remove(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart)
  clearCart(
    @CurrentUser() user: User | undefined,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.clear(visitor),
    )
  }

  @Public()
  @OptionalUser()
  @Throttle({ default: FIVE_PER_MINUTE_LIMIT })
  @Mutation(() => Cart)
  applyPromoCode(
    @CurrentUser() user: User | undefined,
    @Args('input') input: ApplyPromoCodeInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.applyPromoCode(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart)
  removePromoCode(
    @CurrentUser() user: User | undefined,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.removePromoCode(visitor),
    )
  }

  private async reply(
    { req }: GraphqlContext,
    user: User | undefined,
    callService: (visitor: Visitor) => Promise<CartAnswer>,
  ): Promise<Cart> {
    const visitor = toVisitor(user?.id, req.headers.cookie)

    const { cart, token } = await callService(visitor)

    const isGuestCookieSpent = Boolean(visitor.userId && visitor.token)

    if (token || isGuestCookieSpent) {
      writeCartCookie(req.res, token, this.isCookieSecure)
    }

    return cart
  }
}
