import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { NotificationsService } from './notifications.service'
import { NotificationsInput } from './notifications.input'
import { Notification, NotificationsPage } from './notifications.models'

@Resolver()
export class NotificationsResolver {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => NotificationsPage, {
    description:
      'What happened in the last 30 days, the newest first; for managers and administrators',
  })
  notifications(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'The page to read' })
    input: NotificationsInput,
  ): Promise<Page<Notification>> {
    return this.notificationsService.findPage(input, userId)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => Int, {
    description:
      'How many events the signed-in person has not read, counted to 100; for managers and administrators',
  })
  unreadNotificationCount(
    @CurrentUser() { id: userId }: User,
  ): Promise<number> {
    return this.notificationsService.countUnread(userId)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description:
      'Marks an event as read by the signed-in person, also when it is read already or no longer there; for managers and administrators',
  })
  async markNotificationRead(
    @CurrentUser() { id: userId }: User,
    @Args('id', { type: () => Int, description: 'The id of the event' })
    id: number,
  ): Promise<boolean> {
    await this.notificationsService.markRead(userId, id)

    return true
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description:
      'Marks as read by the signed-in person every event up to this one; for managers and administrators',
  })
  async markAllNotificationsRead(
    @CurrentUser() { id: userId }: User,
    @Args('upTo', {
      type: () => Int,
      description:
        'The id of the newest event that was shown; later ones stay unread',
    })
    upTo: number,
  ): Promise<boolean> {
    await this.notificationsService.markAllRead(userId, upTo)

    return true
  }
}
