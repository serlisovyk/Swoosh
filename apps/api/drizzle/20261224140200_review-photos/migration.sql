CREATE TABLE "review_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"review_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"state" "photo_state" DEFAULT 'PENDING'::"photo_state" NOT NULL,
	"sizes" jsonb DEFAULT '[]' NOT NULL
);

CREATE UNIQUE INDEX "review_photos_file_id_unique" ON "review_photos" ("file_id");
CREATE INDEX "review_photos_review_id_index" ON "review_photos" ("review_id");
ALTER TABLE "review_photos" ADD CONSTRAINT "review_photos_review_id_reviews_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE CASCADE;
ALTER TABLE "review_photos" ADD CONSTRAINT "review_photos_file_id_files_id_fkey" FOREIGN KEY ("file_id") REFERENCES "files"("id");