CREATE TYPE "delivery_method" AS ENUM('PICKUP', 'COURIER');
CREATE TYPE "order_status" AS ENUM('PROCESSING', 'COMPLETED', 'CANCELLED');
CREATE TYPE "payment_method" AS ENUM('ONLINE', 'CARD_ON_RECEIPT', 'CASH');
CREATE TABLE "order_items" (
	"order_id" uuid,
	"position" integer,
	"product_id" uuid NOT NULL,
	"size_id" uuid,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"color" text NOT NULL,
	"size" numeric(3,1) NOT NULL,
	"price" integer NOT NULL,
	"old_price" integer,
	"quantity" integer NOT NULL,
	CONSTRAINT "order_items_pkey" PRIMARY KEY("order_id","position")
);

CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "orders_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 10001 CACHE 1),
	"request_id" uuid NOT NULL UNIQUE,
	"access_token" text NOT NULL UNIQUE,
	"user_id" uuid,
	"status" "order_status" DEFAULT 'PROCESSING'::"order_status" NOT NULL,
	"payment_method" "payment_method" NOT NULL,
	"delivery_method" "delivery_method" NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"comment" text,
	"shop_name" text,
	"shop_address" text,
	"company" text,
	"region" text,
	"city" text,
	"street" text,
	"house" text,
	"postal_code" text,
	"promo_code" text,
	"promo_discount" bigint NOT NULL,
	"delivery_price" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX "order_items_product_id_index" ON "order_items" ("product_id");
CREATE INDEX "order_items_size_id_index" ON "order_items" ("size_id");
CREATE INDEX "orders_user_id_index" ON "orders" ("user_id");
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id");
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_size_id_product_sizes_id_fkey" FOREIGN KEY ("size_id") REFERENCES "product_sizes"("id") ON DELETE SET NULL;
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL;