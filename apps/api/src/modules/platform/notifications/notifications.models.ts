import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import {
  NOTIFICATION_EVENT,
  type NotificationEvent,
} from './notifications.enums'

@ObjectType()
export class Notification {
  @Field(() => Int, { description: 'Grows with each event' })
  id!: number

  @Field(() => Date, { description: 'When it happened' })
  createdAt!: Date

  @Field(() => NOTIFICATION_EVENT, { description: 'What happened' })
  event!: NotificationEvent

  @Field(() => ID, {
    description: 'The UUID of the order, the request or the review',
  })
  subjectId!: string

  @Field(() => String, {
    nullable: true,
    description:
      'The number of the order, or the name of the product of a review; null for a request',
  })
  subjectName!: string | null

  @Field({ description: 'Whether the signed-in person has marked it as read' })
  isRead!: boolean
}

@ObjectType()
export class NotificationsPage extends PageModel {
  @Field(() => [Notification], { description: 'The events of this page' })
  items!: Notification[]
}
