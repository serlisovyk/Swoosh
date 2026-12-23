CREATE TABLE "product_colors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"product_id" uuid NOT NULL,
	"name" text NOT NULL,
	"hex" text NOT NULL
);

CREATE TABLE "product_sizes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"color_id" uuid NOT NULL,
	"size" numeric(3,1) NOT NULL,
	"stock" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "product_sizes_stock_check" CHECK ("stock" >= 0)
);

CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text NOT NULL,
	"price" integer NOT NULL,
	"old_price" integer,
	"material" text,
	"category_id" uuid NOT NULL,
	"is_hit" boolean NOT NULL,
	"is_new" boolean NOT NULL,
	"is_withdrawn" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_price_check" CHECK ("price" > 0),
	CONSTRAINT "products_old_price_check" CHECK ("old_price" > "price")
);

CREATE UNIQUE INDEX "product_colors_name_unique" ON "product_colors" ("product_id",lower("name"));
CREATE UNIQUE INDEX "product_sizes_size_unique" ON "product_sizes" ("color_id","size");
CREATE UNIQUE INDEX "products_slug_unique" ON "products" ("slug");
CREATE INDEX "products_category_id_index" ON "products" ("category_id");
ALTER TABLE "product_colors" ADD CONSTRAINT "product_colors_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE;
ALTER TABLE "product_sizes" ADD CONSTRAINT "product_sizes_color_id_product_colors_id_fkey" FOREIGN KEY ("color_id") REFERENCES "product_colors"("id") ON DELETE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id");