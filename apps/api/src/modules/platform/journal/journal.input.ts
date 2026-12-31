import { Field, ID, InputType } from '@nestjs/graphql'
import { IsEnum, IsOptional, IsUUID } from 'class-validator'
import { PaginationInput } from '@/common/pagination'
import { JOURNAL_SECTION, type JournalSection } from './journal.enums'

@InputType()
export class JournalInput extends PaginationInput {
  @Field(() => JOURNAL_SECTION, {
    nullable: true,
    description: 'Only entries of this section; null for all',
  })
  @IsOptional()
  @IsEnum(JOURNAL_SECTION)
  section?: JournalSection | null

  @Field(() => ID, {
    nullable: true,
    description: 'Only what the person of this UUID did; null for all',
  })
  @IsOptional()
  @IsUUID()
  authorId?: string | null

  @Field(() => ID, {
    nullable: true,
    description:
      'Only entries of the order, the product, the request, the review, the category, the article, the account or the invitation of this UUID; null for all',
  })
  @IsOptional()
  @IsUUID()
  subjectId?: string | null
}
