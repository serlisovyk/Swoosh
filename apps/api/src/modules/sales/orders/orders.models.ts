import {
  Field,
  Float,
  ID,
  Int,
  ObjectType,
  OmitType,
  PickType,
} from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { CatalogPhoto } from '@/modules/catalog/products'
import { Address, User } from '@/modules/identity/users'
import { PickupShop } from '@/modules/platform/shop'
import { CartItem } from '@/modules/sales/cart'
import { DELIVERY_METHOD, type DeliveryMethod } from '@/modules/sales/delivery'
import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from './orders.enums'

@ObjectType()
export class OrderItem extends PickType(CartItem, [
  'color',
  'quantity',
] as const) {
  @Field({ description: 'The name of the model when the order was placed' })
  name!: string

  @Field({ description: 'The slug of the product when the order was placed' })
  slug!: string

  @Field(() => Float, { description: 'The shoe size, such as 42.5' })
  size!: number

  @Field(() => Int, {
    description:
      'The price of a pair when the order was placed, in whole cents',
  })
  price!: number

  @Field(() => Int, {
    nullable: true,
    description:
      'The price of a pair without the sale when the order was placed, in whole cents; null when it was not on sale',
  })
  oldPrice!: number | null

  @Field(() => Float, {
    description: 'The price times the quantity, in whole cents',
  })
  sum!: number
}

@ObjectType()
export class OrderShop extends PickType(PickupShop, [
  'name',
  'address',
] as const) {
  @Field(() => String, {
    nullable: true,
    description:
      'The opening hours of the shop as they are now; null when the shop is closed',
  })
  openingHours!: string | null
}

@ObjectType()
export class Order {
  @Field(() => ID, { description: 'The UUID of the order' })
  id!: string

  @Field(() => Int, { description: 'The number shown to people' })
  number!: number

  @Field({ description: 'When the order was placed' })
  createdAt!: Date

  @Field(() => ORDER_STATUS, { description: 'How far the order is' })
  status!: OrderStatus

  @Field(() => PAYMENT_METHOD, { description: 'How the buyer chose to pay' })
  paymentMethod!: PaymentMethod

  @Field(() => PAYMENT_STATUS, {
    nullable: true,
    description:
      'The state of the online payment; null when nothing is paid online',
  })
  paymentStatus!: PaymentStatus | null

  @Field(() => DELIVERY_METHOD, {
    description: 'How the order reaches the buyer',
  })
  deliveryMethod!: DeliveryMethod

  @Field(() => OrderShop, {
    nullable: true,
    description: 'The shop to pick the order up in; null for a courier',
  })
  shop!: OrderShop | null

  @Field(() => [OrderItem], {
    description: 'What was ordered, with the prices of that time',
  })
  items!: OrderItem[]

  @Field(() => Float, {
    description:
      'What the items cost without the sale and the promo code, in whole cents',
  })
  subtotal!: number

  @Field(() => Float, {
    description: 'What the sale prices took off, in whole cents',
  })
  discount!: number

  @Field(() => String, {
    nullable: true,
    description: 'The promo code that took money off; null when none did',
  })
  promoCode!: string | null

  @Field(() => Float, {
    description: 'What the promo code took off, in whole cents',
  })
  promoDiscount!: number

  @Field(() => Int, { description: 'The price of the delivery in whole cents' })
  deliveryPrice!: number

  @Field(() => Float, {
    description: 'What the buyer pays, delivery included, in whole cents',
  })
  total!: number
}

@ObjectType()
export class OrdersPage extends PageModel {
  @Field(() => [Order], { description: 'The orders of this page' })
  items!: Order[]
}

@ObjectType()
export class OrderDetailsItem extends OrderItem {
  @Field(() => String, {
    nullable: true,
    description:
      'The slug of the product now; null when it is no longer on sale',
  })
  productSlug!: string | null

  @Field(() => CatalogPhoto, {
    nullable: true,
    description: 'The main photo of the product now; null when it has none',
  })
  photo!: CatalogPhoto | null
}

@ObjectType()
export class OrderDetails extends OmitType(Order, ['items'] as const) {
  @Field(() => [OrderDetailsItem], {
    description: 'What was ordered, with the prices of that time',
  })
  items!: OrderDetailsItem[]

  @Field({ description: 'The first name of the recipient' })
  firstName!: string

  @Field({ description: 'The last name of the recipient' })
  lastName!: string

  @Field({ description: 'Where the letters about the order go' })
  email!: string

  @Field({ description: 'The phone of the recipient' })
  phone!: string

  @Field(() => String, {
    nullable: true,
    description: 'What the buyer wrote to the shop; null when nothing',
  })
  comment!: string | null

  @Field(() => String, {
    nullable: true,
    description:
      'Why the order was canceled, as the staff wrote it; null when no reason was given or the order is not canceled',
  })
  cancellationReason!: string | null

  @Field(() => Address, {
    nullable: true,
    description: 'Where the courier goes; null for a pickup',
  })
  address!: Address | null
}

@ObjectType()
export class OrderStatusCount {
  @Field(() => ORDER_STATUS, { description: 'A status' })
  status!: OrderStatus

  @Field(() => Int, { description: 'How many orders have this status' })
  count!: number
}

@ObjectType()
export class OrderDetailsPage extends PageModel {
  @Field(() => [OrderStatusCount], {
    description:
      'Every status with its count under the search and the filters; the chosen status does not narrow them',
  })
  statusCounts!: OrderStatusCount[]

  @Field(() => [OrderDetails], { description: 'The orders of this page' })
  items!: OrderDetails[]
}

@ObjectType()
export class OrderStatusAuthor extends PickType(User, [
  'name',
  'email',
] as const) {}

@ObjectType()
export class AdminOrder extends OrderDetails {
  @Field(() => Date, {
    nullable: true,
    description: 'When the status last changed; null while it never did',
  })
  statusChangedAt!: Date | null

  @Field(() => OrderStatusAuthor, {
    nullable: true,
    description:
      'Who changed the status last; null when it never changed, the shop did it by itself or the account is removed',
  })
  statusChangedBy!: OrderStatusAuthor | null

  @Field(() => String, {
    nullable: true,
    description:
      'What the staff noted about the order, never shown to the buyer; null when nothing',
  })
  note!: string | null

  @Field(() => Int, {
    description: 'Grows with each change of the note; changeOrderNote takes it',
  })
  noteVersion!: number

  @Field(() => ID, {
    nullable: true,
    description:
      'The account the order belongs to: the one it was placed from, or for a guest order the one with its confirmed email; null when there is none',
  })
  customerId!: string | null
}

@ObjectType()
export class GuestOrder extends PickType(OrderDetails, [
  'id',
  'number',
  'createdAt',
  'status',
  'paymentMethod',
  'paymentStatus',
  'deliveryMethod',
  'shop',
  'items',
  'subtotal',
  'discount',
  'promoDiscount',
  'deliveryPrice',
  'total',
] as const) {}

@ObjectType()
export class GuestOrdersPage extends OmitType(OrderDetailsPage, [
  'items',
] as const) {
  @Field(() => [GuestOrder], { description: 'The orders of this page' })
  items!: GuestOrder[]
}
