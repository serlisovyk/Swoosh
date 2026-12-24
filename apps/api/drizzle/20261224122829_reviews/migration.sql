CREATE TYPE "review_status" AS ENUM('PENDING', 'PUBLISHED', 'REJECTED');
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"rating" integer NOT NULL,
	"text" text NOT NULL,
	"author_name" text,
	"status" "review_status" DEFAULT 'PENDING'::"review_status" NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_rating_check" CHECK ("rating" between 1 and 5)
);

CREATE UNIQUE INDEX "reviews_user_id_product_id_unique" ON "reviews" ("user_id","product_id");
CREATE INDEX "reviews_product_id_index" ON "reviews" ("product_id","status","created_at","id");
CREATE INDEX "reviews_status_index" ON "reviews" ("status","updated_at","id");
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE;