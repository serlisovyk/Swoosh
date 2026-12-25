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
import { Address, User } from '@/modules/identity/users'
import { CartItem } from '@/modules/sales/cart'
import {
  DELIVERY_METHOD,
  PickupShop,
  type DeliveryMethod,
} from '@/modules/sales/delivery'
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
  'name',
  'slug',
  'color',
  'size',
  'price',
  'oldPrice',
  'quantity',
] as const) {
  @Field(() => Float)
  sum!: number
}

@ObjectType()
export class OrderShop extends PickType(PickupShop, [
  'name',
  'address',
] as const) {}

@ObjectType()
export class Order {
  @Field(() => ID)
  id!: string

  @Field(() => Int)
  number!: number

  @Field()
  createdAt!: Date

  @Field(() => ORDER_STATUS)
  status!: OrderStatus

  @Field(() => PAYMENT_METHOD)
  paymentMethod!: PaymentMethod

  @Field(() => PAYMENT_STATUS, { nullable: true })
  paymentStatus!: PaymentStatus | null

  @Field(() => DELIVERY_METHOD)
  deliveryMethod!: DeliveryMethod

  @Field(() => OrderShop, { nullable: true })
  shop!: OrderShop | null

  @Field(() => [OrderItem])
  items!: OrderItem[]

  @Field(() => Float)
  subtotal!: number

  @Field(() => Float)
  discount!: number

  @Field(() => String, { nullable: true })
  promoCode!: string | null

  @Field(() => Float)
  promoDiscount!: number

  @Field(() => Int)
  deliveryPrice!: number

  @Field(() => Float)
  total!: number
}

@ObjectType()
export class OrdersPage extends PageModel {
  @Field(() => [Order])
  items!: Order[]
}

@ObjectType()
export class OrderDetailsItem extends OrderItem {
  @Field(() => String, { nullable: true })
  productSlug!: string | null
}

@ObjectType()
export class OrderDetails extends OmitType(Order, ['items'] as const) {
  @Field(() => [OrderDetailsItem])
  items!: OrderDetailsItem[]

  @Field()
  firstName!: string

  @Field()
  lastName!: string

  @Field()
  email!: string

  @Field()
  phone!: string

  @Field(() => String, { nullable: true })
  comment!: string | null

  @Field(() => Address, { nullable: true })
  address!: Address | null
}

@ObjectType()
export class OrderDetailsPage extends PageModel {
  @Field(() => [OrderDetails])
  items!: OrderDetails[]
}

@ObjectType()
export class OrderStatusAuthor extends PickType(User, [
  'name',
  'email',
] as const) {}

@ObjectType()
export class AdminOrder extends OrderDetails {
  @Field(() => Date, { nullable: true })
  statusChangedAt!: Date | null

  @Field(() => OrderStatusAuthor, { nullable: true })
  statusChangedBy!: OrderStatusAuthor | null
}
