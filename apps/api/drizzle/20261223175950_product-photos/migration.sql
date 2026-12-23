CREATE TYPE "photo_state" AS ENUM('PENDING', 'READY', 'FAILED');
CREATE TABLE "product_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"product_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"alt" text NOT NULL,
	"position" integer NOT NULL,
	"state" "photo_state" DEFAULT 'PENDING'::"photo_state" NOT NULL,
	"sizes" jsonb DEFAULT '[]' NOT NULL
);

CREATE UNIQUE INDEX "product_photos_file_id_unique" ON "product_photos" ("file_id");
CREATE INDEX "product_photos_product_id_index" ON "product_photos" ("product_id");
ALTER TABLE "product_photos" ADD CONSTRAINT "product_photos_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE;
ALTER TABLE "product_photos" ADD CONSTRAINT "product_photos_file_id_files_id_fkey" FOREIGN KEY ("file_id") REFERENCES "files"("id");