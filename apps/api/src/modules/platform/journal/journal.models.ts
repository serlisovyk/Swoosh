import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { USER_ROLE, type UserRole } from '@/modules/identity/users'
import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  JOURNAL_SECTION,
  type JournalAction,
  type JournalField,
  type JournalSection,
} from './journal.enums'

@ObjectType()
export class JournalAuthor {
  @Field(() => ID, { description: 'The UUID of the account, removed or not' })
  id!: string

  @Field({
    description: 'The name of that time, the email when there was no name',
  })
  name!: string

  @Field(() => USER_ROLE, { description: 'The role of that time' })
  role!: UserRole
}

@ObjectType()
class JournalChange {
  @Field(() => JOURNAL_FIELD, { description: 'What changed' })
  field!: JournalField

  @Field(() => String, {
    nullable: true,
    description: 'Which part of it changed; null when it has no parts',
  })
  detail?: string | null

  @Field(() => String, {
    nullable: true,
    description:
      'The value before as text: a code, whole cents, true or a name; null when there was none, both null when only the fact is kept',
  })
  before!: string | null

  @Field(() => String, {
    nullable: true,
    description:
      'The value after as text: a code, whole cents, true or a name; null when there is none, both null when only the fact is kept',
  })
  after!: string | null
}

@ObjectType()
export class JournalEntry {
  @Field(() => ID, { description: 'Grows with each entry' })
  id!: number

  @Field(() => Date, { description: 'When it was done' })
  createdAt!: Date

  @Field(() => JOURNAL_SECTION, { description: 'The part of the shop' })
  section!: JournalSection

  @Field(() => JOURNAL_ACTION, { description: 'What was done' })
  action!: JournalAction

  @Field(() => ID, {
    description: 'The UUID of the record the entry is about',
  })
  subjectId!: string

  @Field({
    description:
      'What names the record: the number of an order; the name of a product, also for a review of it, of a category or of a pickup shop at that time; the title of an article at that time; the code of a promo code; when a request was sent or a subscriber left the address, such as 2026-12-27 14:05 UTC; the name of a person of the staff, the email when there is none; or the name of a page or of a setting of the shop',
  })
  subjectName!: string

  @Field(() => JournalAuthor, {
    nullable: true,
    description: 'Who did it; null when the shop did it by itself',
  })
  author!: JournalAuthor | null

  @Field(() => [JournalChange], { description: 'What became different' })
  changes!: JournalChange[]
}

@ObjectType()
export class JournalPage extends PageModel {
  @Field(() => [JournalEntry], { description: 'The entries of this page' })
  items!: JournalEntry[]
}
