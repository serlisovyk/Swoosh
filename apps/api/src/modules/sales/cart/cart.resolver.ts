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
  @Query(() => Cart, {
    description:
      'The cart of the signed-in user or of the guest of the cookie; reading it after a sign-in joins the two',
  })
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
  @Mutation(() => Cart, {
    description:
      'Adds pairs of a size to the cart; starts the cart of a guest and sets its cookie',
  })
  addToCart(
    @CurrentUser() user: User | undefined,
    @Args('input', { description: 'The size and how many pairs to add' })
    input: CartItemQuantityInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.add(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart, {
    description: 'Sets how many pairs of a size the cart holds',
  })
  changeCartItem(
    @CurrentUser() user: User | undefined,
    @Args('input', { description: 'The size and its new number of pairs' })
    input: CartItemQuantityInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.change(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart, { description: 'Removes a size from the cart' })
  removeCartItem(
    @CurrentUser() user: User | undefined,
    @Args('input', { description: 'The size to remove' }) input: CartItemInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.remove(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart, {
    description: 'Removes every line; the promo code stays',
  })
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
  @Mutation(() => Cart, {
    description:
      'Puts a promo code on the cart; a code that does not fit the items is refused',
  })
  applyPromoCode(
    @CurrentUser() user: User | undefined,
    @Args('input', { description: 'The promo code' })
    input: ApplyPromoCodeInput,
    @Context() context: GraphqlContext,
  ): Promise<Cart> {
    return this.reply(context, user, (visitor) =>
      this.cartService.applyPromoCode(visitor, input),
    )
  }

  @Public()
  @OptionalUser()
  @Mutation(() => Cart, { description: 'Takes the promo code off the cart' })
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
