import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'

export async function insertReviews(
  app: INestApplication,
  productId: string,
  ratings: number[],
  status = 'PUBLISHED',
): Promise<void> {
  const { db } = app.get(DatabaseService)

  await db.$client.query(
    `with authors as (
       insert into users (email, password_hash, role)
       select gen_random_uuid() || '@example.com', 'hash', 'USER'
       from unnest($2::int[])
       returning id
     ),
     numbered as (
       select id, row_number() over () as number from authors
     )
     insert into reviews (user_id, product_id, rating, text, status)
     select id, $1, ($2::int[])[number], 'Comfortable', $3 from numbered`,
    [productId, ratings, status],
  )
}
