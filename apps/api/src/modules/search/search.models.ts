import { Field, ObjectType } from '@nestjs/graphql'
import { ProductsPage } from '@/modules/catalog/products'
import { ContactRequestsPage } from '@/modules/forms/contact-requests'
import { IndividualOrdersPage } from '@/modules/forms/individual-orders'
import { UsersPage } from '@/modules/identity/users'
import { GuestOrdersPage, OrderDetailsPage } from '@/modules/sales/orders'

@ObjectType()
export class AdminSearch {
  @Field(() => OrderDetailsPage, {
    description:
      'The first 5 orders found by the whole number or a part of the name, email or phone, the newest first',
  })
  orders!: OrderDetailsPage

  @Field(() => IndividualOrdersPage, {
    description:
      'The first 5 requests found by a part of the name, email or phone, the newest first; SPAM is left out',
  })
  individualOrders!: IndividualOrdersPage

  @Field(() => ContactRequestsPage, {
    description:
      'The first 5 messages of the contact form found by a part of the name or email, the newest first; SPAM is left out',
  })
  contactRequests!: ContactRequestsPage

  @Field(() => ProductsPage, {
    nullable: true,
    description:
      'The first 5 products found by the name, the most alike first, drafts and withdrawn ones included; a typo may be forgiven; null for a manager',
  })
  products!: ProductsPage | null

  @Field(() => UsersPage, {
    nullable: true,
    description:
      'The first 5 accounts of buyers, without the staff, found by a part of the name or email, the newest first; null for a manager',
  })
  customers!: UsersPage | null
}

@ObjectType()
export class GuestSearch {
  @Field(() => GuestOrdersPage, {
    description:
      'The order with the whole number, without the data of the buyer; empty for any other text',
  })
  orders!: GuestOrdersPage

  @Field(() => ProductsPage, {
    description:
      'The first 5 products found by the name, the most alike first, drafts and withdrawn ones included; a typo may be forgiven',
  })
  products!: ProductsPage
}
