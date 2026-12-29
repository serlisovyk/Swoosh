ALTER TABLE "products" ADD COLUMN "published_at" timestamp with time zone;
CREATE INDEX "products_published_at_index" ON "products" ("published_at","id");
update "products" set "published_at" = "created_at";
ALTER TABLE "products" ADD CONSTRAINT "products_published_at_check" CHECK ("is_withdrawn" or "published_at" is not null);