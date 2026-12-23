CREATE TABLE "article_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"article_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"is_cover" boolean NOT NULL,
	"alt" text NOT NULL,
	"position" integer NOT NULL,
	"state" "photo_state" DEFAULT 'PENDING'::"photo_state" NOT NULL,
	"sizes" jsonb DEFAULT '[]' NOT NULL
);

CREATE UNIQUE INDEX "article_photos_file_id_unique" ON "article_photos" ("file_id");
CREATE INDEX "article_photos_article_id_index" ON "article_photos" ("article_id");
ALTER TABLE "article_photos" ADD CONSTRAINT "article_photos_article_id_articles_id_fkey" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE;
ALTER TABLE "article_photos" ADD CONSTRAINT "article_photos_file_id_files_id_fkey" FOREIGN KEY ("file_id") REFERENCES "files"("id");